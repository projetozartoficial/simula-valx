"use strict";
/* Criador de mapas: objetos do Protocolo VALORANT (Simula VALX). Spike e zonas de plantar, orbes de
   ultimate, barreiras de início de rodada, teleportes, radianita, utilidades dos agentes (fumaça, parede,
   área incendiária, torreta, câmera, drone) e marcas de site. Entram na categoria "Protocolo VALORANT",
   a primeira da paleta. Arte original, vista de cima. Fica depois de mapa/objetos.js. */

// brilho suave em volta de um ponto (para energia e radianita)
function vxBrilho(g, x, y, r, c, a = 0.55) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, maA(c, a));
  gr.addColorStop(1, maA(c, 0));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
// losango (cristal, orbe)
function vxLosango(g, x, y, w, h, c, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(0, -h / 2);
  g.lineTo(w / 2, 0);
  g.lineTo(0, h / 2);
  g.lineTo(-w / 2, 0);
  g.closePath();
  g.fillStyle = maGrad(g, -w / 2, -h / 2, w, h, c, 0.3);
  g.fill();
  g.lineWidth = maLW(0.8);
  g.strokeStyle = MA_INK;
  g.stroke();
  g.restore();
}
// listras diagonais dentro de um retângulo
function vxListras(g, x, y, w, h, c, passo) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.strokeStyle = c;
  g.lineWidth = passo * 0.35;
  for (let i = -h; i < w + h; i += passo) {
    g.beginPath();
    g.moveTo(x + i, y);
    g.lineTo(x + i - h, y + h);
    g.stroke();
  }
  g.restore();
}
const VX_LETRA = { "#ff4655": "A", "#35d0e8": "B", "#ffb23e": "C" };

const MA_OBJS_VALX = [
  {
    id: "vx_spike",
    nome: "Spike",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    luz: { r: 1.8, c: "#ff4655" },
    draw: (g, W, H) => {
      vxBrilho(g, W / 2, H / 2, W * 0.5, "#ff4655", 0.45);
      g.save();
      g.translate(W / 2, H / 2);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        g[i ? "lineTo" : "moveTo"](Math.cos(a) * W * 0.32, Math.sin(a) * H * 0.32);
      }
      g.closePath();
      g.fillStyle = maGrad(g, -W * 0.3, -H * 0.3, W * 0.6, H * 0.6, "#2a3440", 0.25);
      g.fill();
      g.lineWidth = maLW();
      g.strokeStyle = MA_INK;
      g.stroke();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
        maLine(
          g,
          [
            [Math.cos(a) * W * 0.08, Math.sin(a) * H * 0.08],
            [Math.cos(a) * W * 0.27, Math.sin(a) * H * 0.27]
          ],
          "#ff4655",
          maLW(1.4)
        );
      }
      maCirc(g, 0, 0, W * 0.09, "#ff6b77", { lw: 0.6 });
      g.restore();
    }
  },
  {
    id: "vx_zona",
    nome: "Zona de plantar a Spike",
    cat: "Protocolo VALORANT",
    w: 3,
    h: 3,
    z: 0,
    cores: ["#ff4655", "#35d0e8", "#ffb23e"],
    draw: (g, W, H, R, c) => {
      const m = W * 0.06;
      g.fillStyle = maA(c, 0.12);
      g.fillRect(m, m, W - m * 2, H - m * 2);
      vxListras(g, m, m, W - m * 2, H - m * 2, maA(c, 0.12), W * 0.09);
      g.setLineDash([W * 0.06, W * 0.04]);
      g.strokeStyle = maA(c, 0.85);
      g.lineWidth = maLW(1.2);
      g.strokeRect(m, m, W - m * 2, H - m * 2);
      g.setLineDash([]);
      g.fillStyle = maA(c, 0.8);
      g.font = `bold ${Math.round(H * 0.34)}px Anton, Impact, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(VX_LETRA[c] || "A", W / 2, H / 2);
    }
  },
  {
    id: "vx_site",
    nome: "Placa de site (A, B ou C)",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    cores: ["#ff4655", "#35d0e8", "#ffb23e"],
    draw: (g, W, H, R, c) => {
      maBox(g, W * 0.12, H * 0.12, W * 0.76, H * 0.76, W * 0.08, "#1c2a37");
      g.strokeStyle = c;
      g.lineWidth = maLW(1.2);
      g.strokeRect(W * 0.2, H * 0.2, W * 0.6, H * 0.6);
      g.fillStyle = c;
      g.font = `bold ${Math.round(H * 0.46)}px Anton, Impact, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(VX_LETRA[c] || "A", W / 2, H / 2 + H * 0.02);
    }
  },
  {
    id: "vx_orbe",
    nome: "Orbe de ultimate",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    z: 0,
    luz: { r: 1.2, c: "#7fe6f5" },
    draw: (g, W, H) => {
      g.save();
      g.translate(W / 2, H / 2);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        g[i ? "lineTo" : "moveTo"](Math.cos(a) * W * 0.34, Math.sin(a) * H * 0.34);
      }
      g.closePath();
      g.fillStyle = "#1c2a37";
      g.fill();
      g.lineWidth = maLW();
      g.strokeStyle = MA_INK;
      g.stroke();
      g.restore();
      vxBrilho(g, W / 2, H / 2, W * 0.32, "#7fe6f5", 0.6);
      vxLosango(g, W / 2, H / 2, W * 0.24, H * 0.36, "#7fe6f5");
    }
  },
  {
    id: "vx_barreira",
    nome: "Barreira de início de rodada",
    cat: "Protocolo VALORANT",
    w: 4,
    h: 1,
    luz: { r: 1.6, c: "#35d0e8" },
    draw: (g, W, H) => {
      const y = H * 0.3,
        h = H * 0.4;
      g.fillStyle = "rgba(53,208,232,.28)";
      g.fillRect(0, y, W, h);
      g.strokeStyle = "rgba(127,230,245,.55)";
      g.lineWidth = maLW(0.6);
      const r = h * 0.32;
      for (let x = r; x < W; x += r * 1.8)
        for (let k = 0; k < 2; k++) {
          const cy = y + h * (k ? 0.7 : 0.3),
            cx = x + (k ? r * 0.9 : 0);
          g.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5);
          }
          g.closePath();
          g.stroke();
        }
      maLine(
        g,
        [
          [0, y],
          [W, y]
        ],
        "#7fe6f5",
        maLW(0.9)
      );
      maLine(
        g,
        [
          [0, y + h],
          [W, y + h]
        ],
        "#7fe6f5",
        maLW(0.9)
      );
      maBox(g, 0, H * 0.18, W * 0.05, H * 0.64, 2, "#4a5058");
      maBox(g, W * 0.95, H * 0.18, W * 0.05, H * 0.64, 2, "#4a5058");
    }
  },
  {
    id: "vx_teleporte",
    nome: "Teleportador",
    cat: "Protocolo VALORANT",
    w: 2,
    h: 2,
    z: 0,
    cores: ["#ff9a3c", "#9b7bff"],
    luz: { r: 2, c: "#ffb23e" },
    draw: (g, W, H, R, c) => {
      const cx = W / 2,
        cy = H / 2;
      maCirc(g, cx, cy, W * 0.46, "#2e3238");
      maCirc(g, cx, cy, W * 0.38, "#1c2128", { lw: 0.6 });
      vxBrilho(g, cx, cy, W * 0.4, c, 0.55);
      g.strokeStyle = maA(c, 0.9);
      for (let i = 0; i < 3; i++) {
        g.lineWidth = maLW(1.1 - i * 0.25);
        g.beginPath();
        g.arc(cx, cy, W * (0.12 + i * 0.09), i * 1.7, i * 1.7 + 4.2);
        g.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        maCirc(g, cx + Math.cos(a) * W * 0.42, cy + Math.sin(a) * H * 0.42, W * 0.025, c, { ink: false });
      }
    }
  },
  {
    id: "vx_radianita",
    nome: "Cristais de radianita",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    cores: ["#ff4655", "#35d0e8", "#3ddc84", "#ffb23e", "#9b7bff"],
    luz: { r: 2, c: "#ff4655" },
    draw: (g, W, H, R, c) => {
      vxBrilho(g, W / 2, H / 2, W * 0.5, c, 0.4);
      for (let i = 0; i < 5; i++)
        vxLosango(
          g,
          W * (0.3 + R() * 0.4),
          H * (0.32 + R() * 0.36),
          W * (0.16 + R() * 0.1),
          H * (0.36 + R() * 0.2),
          c,
          (R() - 0.5) * 1.4
        );
    }
  },
  {
    id: "vx_caixa_rad",
    nome: "Caixa de radianita",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    luz: { r: 0.9, c: "#ff4655" },
    draw: (g, W, H) => {
      maBox(g, W * 0.08, H * 0.08, W * 0.84, H * 0.84, W * 0.06, "#3a4652");
      maBox(g, W * 0.16, H * 0.16, W * 0.68, H * 0.68, W * 0.04, "#2b3540", { lw: 0.6 });
      vxListras(g, W * 0.08, H * 0.08, W * 0.84, H * 0.12, "#ffb23e", W * 0.1);
      vxBrilho(g, W / 2, H / 2, W * 0.24, "#ff4655", 0.5);
      vxLosango(g, W / 2, H / 2, W * 0.2, H * 0.3, "#ff4655");
    }
  },
  {
    id: "vx_caixote",
    nome: "Caixote tático",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    cores: ["#5d6b78", "#6a5a44", "#3f4a3c"],
    draw: (g, W, H, R, c) => {
      maBox(g, W * 0.04, H * 0.04, W * 0.92, H * 0.92, W * 0.05, c);
      g.strokeStyle = maTone(c, -0.35);
      g.lineWidth = maLW(0.8);
      g.strokeRect(W * 0.14, H * 0.14, W * 0.72, H * 0.72);
      maLine(
        g,
        [
          [W * 0.14, H * 0.14],
          [W * 0.86, H * 0.86]
        ],
        maTone(c, -0.35),
        maLW(0.8)
      );
      vxListras(g, W * 0.04, H * 0.8, W * 0.92, H * 0.16, "rgba(255,178,62,.85)", W * 0.12);
    }
  },
  {
    id: "vx_sacos",
    nome: "Sacos de areia",
    cat: "Protocolo VALORANT",
    w: 2,
    h: 1,
    draw: (g, W, H, R) => {
      for (let fila = 0; fila < 2; fila++)
        for (let i = 0; i < 4; i++) {
          const x = W * (0.13 + i * 0.25 + (fila ? 0.12 : 0)),
            y = H * (0.32 + fila * 0.36);
          if (x > W * 0.92) continue;
          maEll(g, x, y, W * 0.125, H * 0.2, maTone("#a08a62", (R() - 0.5) * 0.2), {
            rot: (R() - 0.5) * 0.3
          });
        }
    }
  },
  {
    id: "vx_terminal",
    nome: "Terminal da Kingdom",
    cat: "Protocolo VALORANT",
    w: 2,
    h: 1,
    luz: { r: 1.4, c: "#35d0e8" },
    draw: (g, W, H) => {
      maBox(g, W * 0.04, H * 0.18, W * 0.92, H * 0.66, W * 0.03, "#2b3540");
      for (let i = 0; i < 3; i++) {
        const x = W * (0.1 + i * 0.28);
        maBox(g, x, H * 0.28, W * 0.24, H * 0.34, 2, "#0b2a33", { lw: 0.6 });
        g.fillStyle = "rgba(53,208,232,.8)";
        for (let k = 0; k < 3; k++)
          g.fillRect(x + W * 0.03, H * (0.34 + k * 0.08), W * (0.08 + k * 0.04), H * 0.03);
      }
      g.fillStyle = "#e0a03c";
      g.fillRect(W * 0.04, H * 0.7, W * 0.92, H * 0.05);
    }
  },
  {
    id: "vx_torreta",
    nome: "Torreta",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    cores: ["#e8c23a", "#8d9098", "#ff4655"],
    luz: { r: 0.8, c: "#ff4655" },
    draw: (g, W, H, R, c) => {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
        maLine(
          g,
          [
            [W / 2, H / 2],
            [W / 2 + Math.cos(a) * W * 0.42, H / 2 + Math.sin(a) * H * 0.42]
          ],
          "#2e3238",
          maLW(1.6)
        );
      }
      maCirc(g, W / 2, H / 2, W * 0.24, c);
      maBox(g, W * 0.46, H * 0.06, W * 0.08, H * 0.36, 2, "#2e3238", { lw: 0.6 });
      maCirc(g, W / 2, H / 2, W * 0.07, "#ff4655", { lw: 0.5 });
    }
  },
  {
    id: "vx_camera",
    nome: "Câmera de vigilância",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    z: 2,
    luz: { r: 0.7, c: "#ff4655" },
    draw: (g, W, H) => {
      g.fillStyle = "rgba(255,70,85,.12)";
      g.beginPath();
      g.moveTo(W / 2, H / 2);
      g.arc(W / 2, H / 2, W * 0.5, -0.5, 0.5);
      g.closePath();
      g.fill();
      maCirc(g, W / 2, H / 2, W * 0.2, "#3a4652");
      maCirc(g, W / 2 + W * 0.06, H / 2, W * 0.08, "#0b0f14", { lw: 0.5 });
      maCirc(g, W / 2 - W * 0.08, H / 2 - H * 0.08, W * 0.03, "#ff4655", { ink: false });
    }
  },
  {
    id: "vx_drone",
    nome: "Drone de reconhecimento",
    cat: "Protocolo VALORANT",
    w: 1,
    h: 1,
    z: 2,
    luz: { r: 0.8, c: "#7fe6f5" },
    draw: (g, W, H) => {
      const p = [
        [0.22, 0.22],
        [0.78, 0.22],
        [0.22, 0.78],
        [0.78, 0.78]
      ];
      p.forEach(([x, y]) =>
        maLine(
          g,
          [
            [W / 2, H / 2],
            [W * x, H * y]
          ],
          "#2e3238",
          maLW(1.2)
        )
      );
      p.forEach(([x, y]) => {
        g.fillStyle = "rgba(200,220,230,.25)";
        g.beginPath();
        g.arc(W * x, H * y, W * 0.15, 0, 7);
        g.fill();
        maCirc(g, W * x, H * y, W * 0.04, "#4a5058", { lw: 0.5 });
      });
      maBox(g, W * 0.36, H * 0.36, W * 0.28, H * 0.28, W * 0.06, "#5d6b78");
      maCirc(g, W / 2, H / 2, W * 0.06, "#7fe6f5", { lw: 0.5 });
    }
  },
  {
    id: "vx_fumaca",
    nome: "Fumaça (smoke)",
    cat: "Protocolo VALORANT",
    w: 3,
    h: 3,
    z: 2,
    cores: ["#8f9aa6", "#6a5aa8", "#4fae6a", "#c7843a"],
    draw: (g, W, H, R, c) => {
      const gr = g.createRadialGradient(W / 2, H / 2, W * 0.1, W / 2, H / 2, W * 0.5);
      gr.addColorStop(0, maA(c, 0.92));
      gr.addColorStop(0.75, maA(c, 0.85));
      gr.addColorStop(1, maA(c, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(W / 2, H / 2, W * 0.5, 0, 7);
      g.fill();
      for (let i = 0; i < 9; i++) {
        const a = R() * 6.3,
          d = W * (0.1 + R() * 0.25);
        const x = W / 2 + Math.cos(a) * d,
          y = H / 2 + Math.sin(a) * d,
          r = W * (0.1 + R() * 0.12);
        const g2 = g.createRadialGradient(x, y, 0, x, y, r);
        g2.addColorStop(0, maA(maTone(c, 0.25), 0.5));
        g2.addColorStop(1, maA(c, 0));
        g.fillStyle = g2;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
    }
  },
  {
    id: "vx_parede",
    nome: "Parede de energia",
    cat: "Protocolo VALORANT",
    w: 4,
    h: 1,
    z: 2,
    cores: ["#4fae6a", "#35d0e8", "#ffd23a", "#ff4655"],
    luz: { r: 1.2, c: "#7fe6f5" },
    draw: (g, W, H, R, c) => {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, maA(c, 0));
      gr.addColorStop(0.5, maA(c, 0.75));
      gr.addColorStop(1, maA(c, 0));
      g.fillStyle = gr;
      g.fillRect(0, H * 0.15, W, H * 0.7);
      for (let i = 0; i < 14; i++) {
        const x = R() * W;
        maLine(
          g,
          [
            [x, H * 0.3],
            [x + W * 0.03, H * 0.5],
            [x - W * 0.01, H * 0.7]
          ],
          maA(maTone(c, 0.4), 0.7),
          maLW(0.5)
        );
      }
    }
  },
  {
    id: "vx_molly",
    nome: "Área incendiária (molly)",
    cat: "Protocolo VALORANT",
    w: 2,
    h: 2,
    z: 0,
    cores: ["#ff7a2a", "#7ad13a", "#9b5cff"],
    luz: { r: 1.6, c: "#ff7a2a" },
    draw: (g, W, H, R, c) => {
      const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.48);
      gr.addColorStop(0, maA(maTone(c, 0.35), 0.85));
      gr.addColorStop(0.7, maA(c, 0.55));
      gr.addColorStop(1, maA(c, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(W / 2, H / 2, W * 0.48, 0, 7);
      g.fill();
      for (let i = 0; i < 16; i++) {
        const a = R() * 6.3,
          d = R() * W * 0.36;
        const x = W / 2 + Math.cos(a) * d,
          y = H / 2 + Math.sin(a) * d,
          s = W * (0.04 + R() * 0.05);
        g.fillStyle = maA(maTone(c, 0.5), 0.8);
        g.beginPath();
        g.moveTo(x, y - s * 1.6);
        g.quadraticCurveTo(x + s, y, x, y + s * 0.6);
        g.quadraticCurveTo(x - s, y, x, y - s * 1.6);
        g.fill();
      }
    }
  },
  {
    id: "vx_fenda",
    nome: "Fenda entre Alpha e Ômega",
    cat: "Protocolo VALORANT",
    w: 2,
    h: 2,
    luz: { r: 2.6, c: "#ff4655" },
    draw: (g, W, H, R) => {
      vxBrilho(g, W / 2, H / 2, W * 0.55, "#ff4655", 0.45);
      vxBrilho(g, W / 2, H / 2, W * 0.3, "#35d0e8", 0.45);
      g.save();
      g.translate(W / 2, H / 2);
      for (let k = 0; k < 2; k++) {
        g.fillStyle = k ? "#35d0e8" : "#ff4655";
        g.beginPath();
        for (let i = 0; i <= 20; i++) {
          const t = i / 20,
            y = (t - 0.5) * H * 0.85,
            x = Math.sin(t * 7 + k) * W * 0.06 + (k ? 1 : -1) * W * 0.07 * Math.sin(t * Math.PI);
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.lineTo(0, H * 0.42);
        g.closePath();
        g.fill();
      }
      g.fillStyle = "#0a0f14";
      g.beginPath();
      g.ellipse(0, 0, W * 0.05, H * 0.36, 0, 0, 7);
      g.fill();
      g.restore();
      maSpeck(g, 0, 0, W, H, R, 14, ["#ff6b77", "#7fe6f5", "#ece8e1"], W * 0.008, W * 0.02);
    }
  },
  {
    id: "vx_spawn",
    nome: "Marca de spawn",
    cat: "Protocolo VALORANT",
    w: 3,
    h: 2,
    z: 0,
    cores: ["#ff4655", "#35d0e8"],
    draw: (g, W, H, R, c) => {
      g.fillStyle = maA(c, 0.1);
      g.fillRect(0, 0, W, H);
      g.strokeStyle = maA(c, 0.6);
      g.lineWidth = maLW(0.9);
      g.strokeRect(W * 0.03, H * 0.05, W * 0.94, H * 0.9);
      for (let i = 0; i < 3; i++) {
        const x = W * (0.25 + i * 0.25);
        maLine(
          g,
          [
            [x - W * 0.07, H * 0.62],
            [x, H * 0.38],
            [x + W * 0.07, H * 0.62]
          ],
          maA(c, 0.8),
          maLW(1.4)
        );
      }
    }
  }
];
MA_OBJS_VALX.forEach(o => {
  o.z = o.z ?? 1;
  MA_OBJS.push(o);
  MA_OBJ[o.id] = o;
});
MA_CATS.unshift("Protocolo VALORANT");

/* O que era do Simula Ordem e não faz sentido no VALX sai da paleta (continua desenhando em mapas antigos).
   O resto da categoria Paranormal vira "Fenda e radívoros", com nomes do cenário. */
const VX_FORA_DA_PALETA = [
  "circ_sangue",
  "circ_morte",
  "circ_conh",
  "circ_energia",
  "circ_medo",
  "livro",
  "sigilo",
  "bandeira",
  "olhos",
  "monolito"
];
VX_FORA_DA_PALETA.forEach(id => MA_OBJ[id] && (MA_OBJ[id].cat = "Fora da paleta"));
const VX_NOMES = {
  portal: "Portal para a Terra Ômega",
  fenda: "Fenda dimensional",
  cristal: "Cristais de energia instável",
  raizes: "Veias de radianita",
  tentaculos: "Raízes mutantes",
  casulo: "Casulos de radívoro",
  gaiola: "Jaula de contenção",
  sofaroxo: "Sofá em U (sala de reunião)"
};
Object.entries(VX_NOMES).forEach(([id, n]) => MA_OBJ[id] && (MA_OBJ[id].nome = n));
// velas e altar continuam, mas na igreja
["velas", "altar"].forEach(id => MA_OBJ[id] && (MA_OBJ[id].cat = "Cemitério e igreja"));
MA_OBJS.forEach(o => {
  if (o.cat === "Paranormal") o.cat = "Fenda e radívoros";
  if (o.cat === "Ordem e arsenal") o.cat = "Base e arsenal";
});
MA_CATS.splice(MA_CATS.indexOf("Paranormal"), 1, "Fenda e radívoros");
MA_CATS.splice(MA_CATS.indexOf("Ordem e arsenal"), 1, "Base e arsenal");

/* Pisos e paredes do cenário: os do Simula Ordem que eram "paranormais" ganham nomes do VALX. */
const VX_PISOS = {
  Z: "Carne mutante (radívoros)",
  I: "Chão queimado",
  J: "Piso manchado de sangue",
  V: "Vazio entre as Terras",
  X: "Lodo da fenda",
  Y: "Glifos da Terra Ômega",
  z: "Fendas de radianita"
};
MA_PISOS.forEach(p => {
  if (VX_PISOS[p[0]]) p[2] = VX_PISOS[p[0]];
  if (p[3] === "Paranormal") p[3] = "Fenda";
});
Object.values(MA_PISO).forEach(p => {
  if (VX_PISOS[p.cod]) p.nome = VX_PISOS[p.cod];
  if (p.cat === "Paranormal") p.cat = "Fenda";
});
const VX_PAREDES = {
  ordem: "Escura (estilo base do Protocolo)",
  carne: "Carne mutante",
  morte: "Lodo da fenda",
  energia: "Estática de radianita"
};
Object.entries(VX_PAREDES).forEach(([id, n]) => MA_PAREDE[id] && (MA_PAREDE[id].nome = n));
