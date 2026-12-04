// Genera feed-meta.csv (catálogo de Meta / WhatsApp) a partir de stock.js.
// Lo corre GitHub solo cada vez que cambia stock.js (ver .github/workflows/feed-meta.yml).
// Uso manual: node scripts/generar-feed.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RAIZ = path.join(__dirname, "..");
const SITIO = "https://rechulaind.github.io";

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(RAIZ, "stock.js"), "utf8"), ctx);
const C = ctx.window.CONFIG || {};
const STOCK = ctx.window.STOCK || [];

const descuento = C.descuento || 0;
const precioContado = p => {
  if (p.precioEspecial) return p.precioEspecial;
  let v = p.precio * (1 - descuento / 100);
  if (C.redondeo > 0) v = Math.floor(v / C.redondeo) * C.redondeo;
  return Math.round(v);
};
const pesos = n => "$" + Math.round(n).toLocaleString("es-AR");
const csv = v => {
  const s = String(v == null ? "" : v).replace(/\s+/g, " ").trim();
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const url = f => SITIO + "/fotos/" + encodeURIComponent(f);

const columnas = ["id", "title", "description", "availability", "condition", "price", "link",
  "image_link", "additional_image_link", "brand", "size", "product_type"];

const filas = [];
for (const p of STOCK) {
  // Solo lo que se ve en la web: con stock, no oculto, con talles, precio y foto
  if (p.agotado || p.oculto || !p.talles || !p.talles.length || !p.precio || !p.foto) continue;
  const talles = p.talles.filter(t => t !== "A consultar");
  const tallesTxt = !talles.length ? "Talle a consultar"
    : talles.length === 1 ? (talles[0] === "Único" ? "Talle único" : "Talle " + talles[0])
    : "Talles " + talles.join(", ");
  const extras = [...new Set([...(p.fotosExtra || []), ...Object.values(p.fotosVariante || {})])]
    .filter(f => f && f !== p.foto).slice(0, 10).map(url).join(",");
  const partes = [p.descripcion || p.nombre];
  if (p.variantes && p.variantes.length) partes.push("Estampas/colores: " + p.variantes.join(", ") + ".");
  partes.push(tallesTxt + ".");
  if (descuento || p.precioEspecial) partes.push(pesos(precioContado(p)) + " en efectivo o transferencia.");
  partes.push("Código " + p.codigo + ".");

  filas.push({
    id: p.codigo,
    title: p.nombre,
    description: partes.join(" "),
    availability: "in stock",
    condition: "new",
    price: p.precio + " ARS",
    link: SITIO + "/?p=" + p.codigo,
    image_link: url(p.foto),
    additional_image_link: extras,
    brand: "Re Chula",
    size: talles.join("/") || "",
    product_type: p.categoria || ""
  });
}

const salida = [columnas.join(",")].concat(filas.map(f => columnas.map(c => csv(f[c])).join(","))).join("\n") + "\n";
fs.writeFileSync(path.join(RAIZ, "feed-meta.csv"), salida, "utf8");
console.log("feed-meta.csv: " + filas.length + " prendas");
