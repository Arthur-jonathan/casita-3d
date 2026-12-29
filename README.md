<div align="center">
  <h1>Casita 3D — Visualização Arquitetônica &amp; Projeto Técnico ABNT</h1>
  <p><strong>Visualizador arquitetônico 3D interativo na web acompanhado de modelo 3D (<code>.obj/.mtl</code>), planta baixa em CAD (<code>.dxf</code>), cortes/elevações vetoriais e memorial descritivo.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/3D_Web_%2F_Three.js-131a29?style=flat-square&logo=threedotjs&logoColor=c1f17b" alt="3D Web" />
    <img src="https://img.shields.io/badge/CAD_%2F_DXF_(ABNT)-E51937?style=flat-square&logo=autodesk&logoColor=white" alt="CAD DXF" />
    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=0f172a" alt="JavaScript" />
    <img src="https://img.shields.io/badge/HTML5_%26_CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="HTML/CSS" />
  </p>
</div>

---

## Sobre o Projeto

O **Casita 3D** reúne modelagem tridimensional interativa no navegador e documentação técnica de engenharia/arquitetura seguindo padrões **ABNT**, conectando minha base em desenho técnico (**AutoCAD — IFSP**) com visualização 3D interativa para web.

## Artefatos Técnicos Incluídos

| Arquivo | Descrição |
| :--- | :--- |
| `index.html`, `app.js`, `style.css` | Aplicação web 3D interativa para inspeção espacial do projeto |
| `casita-3d.obj` / `casita-3d.mtl` | Malha geométrica tridimensional e definições de materiais |
| `planta-casita-abnt.dxf` | Planta técnica em formato CAD (`.dxf`) padronizada conforme normas ABNT |
| `planta-baixa-casita.svg` | Representação vetorial de alta definição da planta baixa |
| `cortes-elevacoes-casita.svg` | Prancha vetorial com cortes e elevações arquitetônicas |
| [`MEMORIAL_DESCRITIVO.md`](MEMORIAL_DESCRITIVO.md) | Especificações construtivas, áreas e detalhamento técnico |

## Como Visualizar Localmente

```bash
git clone https://github.com/Arthur-jonathan/casita-3d.git
cd casita-3d
python -m http.server 8000
```

Abra `http://localhost:8000` no navegador.

---

<div align="center">
  <sub>Desenvolvido por <strong>Arthur Lima</strong> · <a href="https://arthur-jonathan.github.io/">Portfólio 3D</a> · <a href="https://www.linkedin.com/in/arthur-jonathan-lima/">LinkedIn</a></sub>
</div>
