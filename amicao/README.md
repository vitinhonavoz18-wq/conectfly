# AMICÃO PET SHOP — site oficial

Site da AMICÃO PET SHOP (Salvador - BA): vitrine de produtos, atendimento pelo
WhatsApp, localização e mapa. Feito com **Next.js + TypeScript + Tailwind CSS +
Framer Motion + Lucide**.

O site é **100% estático**: depois de gerado, é só uma pasta de arquivos (`out/`)
que pode ser publicada de graça na Cloudflare Pages, Vercel ou Netlify. Não tem
banco de dados nem servidor para manter.

---

## 1. O que editar e onde

| Quero mudar…                         | Arquivo                       |
| ------------------------------------ | ----------------------------- |
| WhatsApp, Instagram, endereço, horário | `src/config/site.ts`          |
| Mensagens automáticas do WhatsApp    | `src/config/site.ts` (final)  |
| Produtos, preços, tamanhos           | `src/data/products.ts`        |
| Fotos dos produtos                   | `public/images/products/...`  |

### Preço
Em `src/data/products.ts`, troque `price: null` por um número, por exemplo
`price: 39.9`. Com `null`, o site mostra "Consulte o preço".

### Horário
Em `src/config/site.ts`, preencha `openingHours`, por exemplo:

```ts
openingHours: [
  { days: "Segunda a sexta", hours: "8h às 18h" },
  { days: "Sábado", hours: "8h às 13h" },
],
```

Enquanto estiver vazio, o site mostra "Consulte pelo WhatsApp antes da sua visita".

### Instagram
Em `src/config/site.ts`, troque `instagram: null` por `instagram: "nomedoperfil"`
(sem @). O ícone aparece sozinho no contato e no rodapé.

---

## 2. Como rodar no computador

Requisito: Node.js 20 ou superior.

```bash
cd amicao
npm install
npm run dev
```

Abra http://localhost:3000.

Para gerar a versão final (pasta `out/`):

```bash
npm run build
```

---

## 3. Como publicar (Cloudflare Pages)

1. Entre em https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Escolha este repositório.
3. Configure:
   - **Root directory:** `amicao`
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Variável de ambiente:** `NEXT_PUBLIC_SITE_URL` = endereço final do site (ex.: `https://www.seudominio.com.br`)
4. Clique em **Save and Deploy**.

> Importante: sem `NEXT_PUBLIC_SITE_URL`, a prévia do link no WhatsApp/Instagram
> e o mapa do site para o Google ficam apontando para `localhost`.

---

## 4. Como trocar ou adicionar fotos

Cada produto usa duas versões quadradas, em WebP, com fundo branco:

```
public/images/products/<categoria>/<nome-do-produto>-600.webp    (celular)
public/images/products/<categoria>/<nome-do-produto>-1200.webp   (ficha ampliada)
```

E, opcionalmente, a versão sem fundo (usada nos destaques animados):

```
<nome-do-produto>-recorte-600.webp e <nome-do-produto>-recorte.webp
```

Os originais recebidos ficam guardados, sem alteração, em `assets-originais/`.

---

## 5. Relatório do tratamento de imagens (entrega inicial)

**Recebidas: 7 imagens** (6 prints de celular de produtos + 1 logo).

| Imagem | O que foi feito | Resultado |
| --- | --- | --- |
| Logo AMICÃO (webp) | O "fundo transparente" era um **quadriculado desenhado** na imagem. Foi removido de verdade, sem halo, preservando contorno laranja, personagem, todos os animais e a faixa PET SHOP. | Logo transparente em 4 tamanhos, versão para fundo escuro, mascote, favicon, ícones de app, imagem de compartilhamento e 4 selos de personagens. |
| Escova dupla | Recorte da moldura do print, fundo removido, **ampliação 2x com IA (Real-ESRGAN)**. | Aprovada: cerdas e pinos ficaram mais nítidos sem alterar o produto. |
| Kit cortador + lixa | Recorte; ampliação clássica 2x + nitidez leve. **Fundo mantido branco.** | A IA apagava a textura da lixa e o recorte transparente comia a lixa prateada — por fidelidade, ficou sobre fundo branco. A segunda foto (com os detalhes) virou galeria. |
| Mordedor com bola de cravos | Recorte, fundo removido, ampliação clássica. | A IA **deformava a marca "BBB pet"** na cartela, então não foi usada. **Foto original de baixa qualidade: recomenda-se nova foto.** |
| Mordedor com bola de tênis | Recorte, fundo removido, ampliação clássica. | Mesmo motivo acima (marca preservada). |
| Peitoral rosa | Recorte, fundo removido, ampliação clássica. | A IA transformava a textura do nylon em um padrão artificial; não foi usada. |
| Roupa pós-cirúrgica | Recorte, fundo removido, ampliação clássica. Preços por tamanho lidos da legenda (N-0 a N-4). | A IA apagava os dentes do zíper; não foi usada. |

- **Tratadas:** 7 de 7.
- **Fundo removido:** 6 (logo + 5 produtos). O kit ficou com fundo branco de propósito.
- **Ampliação com IA:** 1 (escova). Nas outras 5, a IA alterava o produto e foi descartada.
- **Precisam ser substituídas / faltam:** fotos de **rações** (nenhuma recebida — aparecem como
  "Exemplo" no site), e uma foto melhor do **mordedor com bola de cravos**.
