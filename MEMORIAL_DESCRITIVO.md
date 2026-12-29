# Memorial Descritivo — Projeto Arquitetônico Casita (As-Built)

## 1. Identificação do Projeto
- **Imóvel:** Residência térrea ("Casita")
- **Base de Levantamento:** 17 fotografias internas (Lavanderia, Sala, Banheiro, Quarto) + 1 folha de croqui manuscrito com cotas reais de ambientes e mobiliário/eletrodomésticos, obtidos na pasta **Casita** do Google Drive.
- **Sistema Métrico:** Metros (m) | **Escala Gráfica Padrão:** 1:50 (ABNT NBR 6492)
- **Pé-direito interno:** 2,65 m (laje plana contínua)
- **Espessura de alvenaria adotada:** 0,15 m (paredes externas e internas)
- **Dimensões externas máximas:** 13,94 m (Norte–Sul) × 5,54 m (Leste–Oeste, no alinhamento da Sala/Lavanderia)
- **Área Útil Interna Total:** **54,99 m²**
- **Área Construída Estimada (com paredes):** **~66,20 m²**

---

## 2. Arquivos Entregues (100% Gratuitos e Editáveis)
1. **`index.html`** — Estúdio Arquitetônico Interativo (Maquete 3D fiel em Three.js com câmeras equivalentes às fotos + Planta Baixa ABNT interativa + Cortes/Elevação + Tabelas técnicas + Impressão/PDF). Basta abrir no navegador (Chrome/Edge).
2. **`planta-baixa-casita.svg`** — Prancha 01/02: Planta Baixa Técnica Cotada (ABNT 1:50) em vetor puro escalável com carimbo, norte, escala gráfica, quadro de áreas e quadro de esquadrias.
3. **`cortes-elevacoes-casita.svg`** — Prancha 02/02: Corte Longitudinal A-A (13,94 m), Corte Transversal B-B (Banheiro + Lavanderia) e Elevação Interna Leste da Sala (referência Foto 07).
4. **`planta-casita-abnt.dxf`** — Arquivo CAD (DXF R12 métrico em camadas: `0_PAREDES`, `1_ESQUADRIAS`, `2_MOBILIARIO`, `3_COTAS`, `4_TEXTOS`, `5_ELETRICA_HIDRAULICA`, `6_ESTRUTURAL`, `7_CARIMBO`), compatível gratuitamente com LibreCAD, QCAD, FreeCAD, AutoCAD e SketchUp.
5. **`casita-3d.obj` + `casita-3d.mtl`** — Modelo 3D métrico (1 unidade = 1 metro) agrupado por elemento e material, pronto para importar gratuitamente no Blender, SketchUp, FreeCAD ou Sweet Home 3D.
6. **`casita-model.json`** — Base paramétrica canônica de todas as medidas, aberturas, pontos elétricos e mobiliário.

---

## 3. Quadro de Áreas e Detalhamento por Ambiente

| # | Ambiente | Dimensões Medias (Croqui) | Área Útil | Acabamentos e Detalhes Fiéis às Fotos |
|---|----------|---------------------------|-----------|---------------------------------------|
| 1 | **Banheiro** | 1,87 × 2,29 m | **4,28 m²** | Piso cerâmico 45×45 cm bege marmorizado; paredes revestidas até o teto com azulejo 25×25 cm bege claro + **faixa decorativa horizontal marrom a 1,55 m**; **viga inclinada (mão-francesa)** no canto NO; box de vidro temperado verde (`1,00 × 0,75 m` livre / 1,33 m da parede sul até o box) com trilho superior branco; vaso sanitário com caixa acoplada sob basculante norte (`J2`); **basculante interno 3 folhas (`J3`)** na parede leste comunicando com a Lavanderia; gabinete branco floral com tampo de vidro, cuba de apoio quadrada branca e espelho; tomada na parede sul ao lado da pia; ralo de piso e papeleira embutida na parede oeste. |
| 2 | **Lavanderia** | 3,12 × 1,95 / 2,09 m | **6,30 m²** | Piso cerâmico 45×45 cm; **vão livre de 0,88 m sem folha com soleira de pedra preta** para a Sala (`0,50 m` a oeste e `1,85 m` a leste); paredão norte com **janela alumínio 4 módulos maxim-ar (`J1`) com película rosada/roxa nas bandeiras superiores**; **viga inclinada** no canto NE; tanque (`59 × 42 cm`) no canto SO e máquina de lavar frontal Electrolux (`63 × 68,5 cm`) na parede oeste sob o basculante do banheiro; eletrodoméstico embalado no canto SE; pontos elétricos e canaletas aparentes nas paredes oeste e leste. |
| 3 | **Sala + Hall de Entrada** | 5,24 / 4,06 × 4,09 m | **18,93 m²** | Piso cerâmico 45×45 cm com rodapé; **esquema bicolor fiel**: paredes Norte e Sul brancas, parede Oeste (`4,09 m`) e conjunto Leste em **cinza médio**; **hall de entrada recuado** (`1,18–1,24 m` de profundidade × `1,85–1,97 m` de largura) contendo porta principal de alumínio gradeada com veneziana inferior (`P1`, `0,86 m`); parede cinza saliente de `2,12 m` com janela 4 folhas de correr com grade vertical (`J4`); **canaleta branca horizontal aparente** na parede sul (`3,43 m`) com tomada baixa; interruptor entre a porta do banheiro (`0,34 m` do canto oeste) e o vão da lavanderia (`1,52 m` entre vãos). |
| 4 | **Corredor** | 0,86 × 6,68 m | **5,74 m²** | Circulação longitudinal oeste contínua a partir do vão `V2` (`0,87 m`) na parede sul da Sala, correndo rente à parede oeste até o vão da Cozinha (`V3`), dando acesso lateral ao Quarto (`P3`) e à Cozinha (`V3`). |
| 5 | **Quarto** | 2,90 / 2,93 × 4,14 / 4,04 m | **11,92 m²** | Paredes brancas; piso cerâmico 45×45 cm com rodapé; janela veneziana alumínio 3 folhas com folha central de vidro (`J5`) na parede leste; porta madeira branca (`P3`, `0,85 m`) na parede oeste abrindo para dentro contra a parede sul (`3,07 m` da parede norte até a porta e `0,22 m` até a parede sul); **guarda-roupa branco `1,78 × 0,46 m`** (3 portas de correr, espelho central e 9 gavetas 3×3) encostado no canto NO; cômoda de madeira marrom ao lado; interruptor junto à porta e tomada baixa na parede norte. |
| 6 | **Cozinha** | 2,93 × 2,67 m | **7,82 m²** | Reconstruída integralmente pelas cotas manuscritas (`2,93 × 2,67 m`; parede oeste com `1,40 m` ao norte + vão `V3` de `0,97 m` + `0,30 m` ao sul). Disposição ergonômica dos 4 equipamentos medidos: **pia `1,50 × 0,55 m`**, **fogão `74 × 47 cm`**, **geladeira `60 × 66 cm`** e **bancada `85 × 60 cm`**. |

---

## 4. Quadro de Esquadrias

| Código | Tipo | Descrição Fiel | Largura × Altura | Peitoril |
|--------|------|----------------|------------------|----------|
| **P1** | Porta | Entrada principal — Alumínio com grade vertical superior e veneziana inferior (abre para dentro, dobradiça sul) | 0,86 × 2,10 m | 0,00 m |
| **P2** | Porta | Banheiro — Madeira branca lisa (abre para dentro contra parede oeste) | 0,74 × 2,10 m | 0,00 m |
| **P3** | Porta | Quarto — Madeira branca lisa (abre para dentro contra parede sul) | 0,85 × 2,10 m | 0,00 m |
| **V1** | Vão | Acesso Sala ↔ Lavanderia — Sem folha, com soleira de pedra preta | 0,88 × 2,15 m | 0,00 m |
| **V2** | Vão | Acesso Sala ↔ Corredor — Passagem aberta no canto SO da Sala | 0,87 × 2,15 m | 0,00 m |
| **V3** | Vão | Acesso Corredor ↔ Cozinha — Passagem aberta no fundo do Corredor | 0,97 × 2,15 m | 0,00 m |
| **J1** | Janela | Lavanderia Norte — Alumínio 4 módulos maxim-ar com película rosada superior | 3,00 × 1,15 m | 1,05 m |
| **J2** | Janela | Banheiro Norte (sobre vaso) — Basculante alumínio 3 folhas vidro fosco | 0,56 × 0,58 m | 1,72 m |
| **J3** | Janela | Interna Banheiro ↔ Lavanderia — Basculante alumínio 3 folhas vidro fosco | 0,56 × 0,58 m | 1,62 m |
| **J4** | Janela | Sala Leste — 4 folhas correr alumínio com grade de proteção vertical | 1,46 × 1,00 m | 1,05 m |
| **J5** | Janela | Quarto Leste — Veneziana alumínio 3 folhas (folha central em vidro) | 1,50 × 1,00 m | 1,05 m |

---

## 5. Notas de Consistência Geométrica (Reconciliação As-Built)
1. **Fechamento Longitudinal do Corredor:** `4,14 m` (Quarto) + `0,15 m` (parede divisória) + `1,40 m` (parede norte da Cozinha) + `0,97 m` (vão da Cozinha) = **`6,66 m`**, fechando com apenas **2 cm** de diferença em relação à cota medida do Corredor (`6,68 m`).
2. **Fechamento Transversal Norte (Banheiro + Lavanderia vs. Sala):** `1,87 m` (Banheiro) + `0,15 m` (parede) + `3,12 m` (Lavanderia) = **`5,14 m`**, coerente com os **`5,24 m`** da parede norte da Sala; da mesma forma, `0,82 m` (Banheiro leste da porta) + `0,18 m` (parede/batente) + `0,50 m` (Lavanderia oeste do vão) = **`1,50 m`**, coerente com os **`1,52 m`** medidos entre as portas na Sala.
3. **Fechamento Transversal Sul (Corredor + Quarto vs. Sala):** `0,86 m` (Corredor) + `0,15 m` (parede) + `2,93 m` (Quarto) = **`3,94 m`**, alinhando a parede leste do Quarto (janela `J5`, com vista para o mesmo muro de cobogó) à parede saliente da Sala (`4,06 m`, janela `J4`).
4. **Cozinha:** Por não haver fotos internas da Cozinha na pasta do Drive, o projeto respeita 100% as cotas do croqui e organiza os 4 equipamentos medidos de forma ergonômica, podendo ser ajustado imediatamente caso você queira indicar a posição exata da janela e dos pontos hidráulicos/gás da cozinha.
