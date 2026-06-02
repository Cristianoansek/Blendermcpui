import express from "express";
import path from "path";
// @ts-ignore
import { createServer as createViteServer } from "vite";
import net from "net";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini if key exists
  let ai: GoogleGenAI | null = null;
  try {
    if (process.env.GEMINI_API_KEY) {
      ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  } catch (e) {
    console.warn("Falha ao inicializar Gemini", e);
  }

  // API Proxy Route for Blender MCP
  app.post("/api/v1/execute", async (req, res) => {
    const { prompt, use_llm, host, port } = req.body;
    let codeToExecute = prompt;

    // Remove http:// ou https:// caso o usuário tenha digitado
    const cleanHost = (host || "127.0.0.1").replace(/^https?:\/\//, '').replace(/\/$/, '');
    const cleanPort = Number(port) || 9876;

    // Se o usuário pedir LLM, convertemos texto natural parabpy python code
    if (use_llm) {
      if (!ai) {
        return res.status(400).json({ status: "error", message: "GEMINI_API_KEY não configurada no servidor. Insira no arquivo .env ou no painel do AI Studio" });
      }
      try {
        console.log("Consultando Gemini para converter prompt:", prompt);
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `Você é um assistente especialista na API Python do Blender (bpy).
O usuário deseja realizar a seguinte ação no Blender: "${prompt}"

Retorne APENAS o código Python compatível com Blender 4.x. 
Não use markdown (sem \`\`\`python). Apenas o código puro. 
O código será executado através da função exec().

Exemplo esperado para criar um cubo:
import bpy
bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 0))`
        });
        
        codeToExecute = response.text || "";
        codeToExecute = codeToExecute.replace(/```python\n?/g, '').replace(/```\n?/g, '').trim();
        console.log("Código gerado pelo Gemini:\n", codeToExecute);
      } catch (err: any) {
        console.error("Erro do Gemini:", err);
        return res.status(500).json({ status: "error", message: "Erro ao consultar Gemini (LLM): " + err.message });
      }
    }

    // O blender-mcp addon espera um JSON TCP assim:
    const command = {
      type: "execute_code",
      params: { code: codeToExecute }
    };

    console.log(`Tentando conectar via TCP em ${cleanHost}:${cleanPort}...`);
    const client = new net.Socket();
    client.setTimeout(12000); // 12 seconds
    
    let dataReceived = '';

    client.on('error', (err) => {
      console.error('Socket TCP Error:', err);
      if (!res.headersSent) {
        res.status(500).json({ status: "error", message: `Falha na conexão TCP com o Blender em ${cleanHost}:${cleanPort} - Erro: ${err.message}` });
      }
    });

    client.on('timeout', () => {
      client.destroy();
      if (!res.headersSent) {
         res.status(504).json({ status: "error", message: "Timeout aguardando o Blender (addon) responder via TCP." });
      }
    });

    client.on('data', (data) => {
      dataReceived += data.toString();
      try {
        const parsed = JSON.parse(dataReceived);
        client.destroy(); // Já temos um json válido
        if (!res.headersSent) {
           res.json(parsed);
        }
      } catch (e) {
        // Falha no parse, assumimos que o payload TCP foi quebrado e aguardamos mais 'data' events.
      }
    });

    // Conecta e dispara comando TCP
    client.connect(cleanPort, cleanHost, () => {
      console.log(`Conectado com sucesso no Blender TCP socket em ${cleanHost}:${cleanPort}`);
      client.write(JSON.stringify(command));
    });
  });

  // Health endpoint for checking connection test logic
  app.get("/health", (req, res) => {
    res.json({ ok: true });
  });

  // Vite middleware for development (handles JS/CSS on the same port)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
