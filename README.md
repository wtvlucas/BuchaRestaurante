# BUCHA: website

Site estático (HTML + CSS + JS, sem build) do restaurante BUCHA, Porto.

## Estrutura
```
index.html        página única (hero, sobre, menu, localização, contacto)
css/style.css     estilos (cor primária em --lime: #D6FF4F)
js/i18n.js        todos os textos PT/EN + dados do menu (nomes, descrições, preços)
js/main.js        idioma, menu, horário aberto/fechado, animações
assets/           favicon e, futuramente, logo e fotografias
```

## Idiomas
O idioma é detetado automaticamente pelo browser (`navigator.languages`):
português → PT, qualquer outro → EN. A escolha manual (botões PT/EN) fica guardada.

## Editar
- **Textos:** `js/i18n.js` (chaves iguais em `pt` e `en`).
- **Menu e preços:** `window.BUCHA_MENU` em `js/i18n.js`.
- **Horário:** `HOURS` em `js/main.js` e o texto em `index.html` (secção localização).
- **Logo:** substituir `<span class="logo__text">BUCHA</span>` no header/footer por `<img src="assets/logo.svg" alt="BUCHA">`.
- Depois de alterar CSS/JS, subir o `?v=1` nos links do `index.html` para limpar a cache dos visitantes.

## Correr localmente
```
python -m http.server 5173
```
