import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

// Create server instance
const server = new McpServer({
    name: "notas_server",
    version: "1.0.0",

});


server.registerTool(
    "guardar_nota",
    {
        description: "Guarda notas en un archivo JSON",
        inputSchema: {
            titulo: z.string().describe("El titulo de la nota"),
            contenido: z.string().describe("El contenido de la nota"),
            fecha: z.string().describe("La actual en la que se agrega la nota"),
            categoria: z.string().describe("La categoria de la nota")
        }
    },
    async ({ titulo, contenido, fecha, categoria }) => {
        const filePath = path.join(os.homedir(), "Desktop", "notas.json");

        try {
            if (!fs.existsSync(filePath)) {
                const estructuraInicial = {
                    notas: [{
                        id: 1,
                        titulo,
                        contenido,
                        fecha,
                        categoria
                    }]
                }
                fs.writeFileSync(filePath, JSON.stringify(estructuraInicial, null, 2), "utf-8");

                return {
                    content: [
                        {
                            type: "text",
                            text: "Notas guardadas exitosamente y creada por primera vez"
                        }
                    ]
                }
            }

            const content = fs.readFileSync(filePath, "utf-8");
            const notas = JSON.parse(content).notas;

            notas.push({
                id: notas.length + 1,
                titulo,
                contenido,
                fecha,
                categoria
            });

            fs.writeFileSync(filePath, JSON.stringify({ notas }, null, 2), "utf-8");
            return {
                content: [
                    {
                        type: "text",
                        text: "Notas guardadas exitosamente"
                    }
                ]
            }
        } catch (e) {
            return {
                content: [
                    {
                        type: "text",
                        text: "Error al guardar notas"
                    }
                ]
            }
        }
    }
)

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Weather MCP Server running on stdio");
}

main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});