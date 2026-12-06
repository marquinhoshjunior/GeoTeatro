# 🎭 GeoTeatro

**Cultura perto de você.**

O GeoTeatro é um projeto web que busca aproximar pessoas do teatro brasileiro, facilitando a descoberta de espaços culturais por meio de um mapa interativo.

A proposta é tornar mais simples encontrar teatros na sua cidade e explorar os espaços culturais ao redor.

## ✨ Funcionalidades

- **Mapa interativo:** navegação pelo mapa do Brasil.
- **Busca por região:** consulta teatros cadastrados na área visível do mapa.
- **Geolocalização:** permite encontrar teatros próximos à localização do usuário.
- **Busca por proximidade:** pesquisa espaços em um raio de até 8 km.
- **Tema claro e escuro:** interface com alternância de aparência e preferência salva no navegador.
- **Design responsivo:** interface adaptada para computadores e dispositivos móveis.
- **Privacidade:** a localização só é solicitada mediante ação do usuário e não é armazenada pelo projeto.

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização e responsividade |
| JavaScript | Funcionalidades e integração com APIs |
| Leaflet | Mapa interativo |
| OpenStreetMap | Dados cartográficos |
| Overpass API | Consulta de teatros cadastrados no OpenStreetMap |

## 🗺️ Como funciona?

O GeoTeatro utiliza o Leaflet para exibir um mapa baseado no OpenStreetMap.

A busca por espaços culturais é realizada por meio da Overpass API, consultando estabelecimentos identificados com a categoria `amenity=theatre`.

Existem duas formas de pesquisa:

1. **Por localização:** utiliza a geolocalização do navegador para pesquisar teatros em até 8 km do usuário.
2. **Por região:** consulta os teatros cadastrados na área atualmente visível no mapa.

Os resultados são apresentados por meio de marcadores interativos, que exibem informações disponíveis sobre cada espaço.

## 🚀 Como executar o projeto

1. Clone este repositório:

   ```bash
   git clone URL_DO_REPOSITORIO
   ```

2. Entre na pasta do projeto:

   ```bash
   cd GeoTeatro
   ```

3. Inicie um servidor local. Uma opção é utilizar Python:

   ```bash
   python -m http.server 8000
   ```

4. Abra no navegador:

   ```text
   http://localhost:8000
   ```

A geolocalização depende de um contexto seguro, como HTTPS ou localhost.

## 📁 Estrutura do projeto

```text
GeoTeatro/
│
├── Index.html
├── style.css
├── script.js
├── privacidade.html
├── termos.html
└── README.md
```

## 🔒 Privacidade e segurança

O GeoTeatro solicita acesso à localização somente quando o usuário seleciona a opção de encontrar teatros próximos.

- A permissão depende do navegador.
- A localização não é armazenada pelo projeto.
- A aplicação não exige criação de conta.
- A localização é utilizada para centralizar o mapa e realizar a busca de proximidade.

## ⚠️ Limitações atuais

O GeoTeatro está em desenvolvimento e utiliza dados abertos do OpenStreetMap.

Isso significa que:

- Nem todos os teatros existentes estão necessariamente cadastrados.
- A precisão das informações depende dos dados disponíveis no OpenStreetMap.
- Alguns estabelecimentos podem não possuir endereço ou nome cadastrados.
- A disponibilidade da busca depende dos serviços externos utilizados pelo projeto.

O projeto ainda não possui uma base de dados própria e verificada de espaços culturais.

## 🔮 Próximos passos

- [ ] Ampliar e melhorar o cadastro de teatros.
- [ ] Desenvolver uma base própria de espaços culturais.
- [ ] Adicionar informações sobre espetáculos em cartaz.
- [ ] Permitir pesquisas por cidade e estado.
- [ ] Melhorar os filtros de busca.
- [ ] Expandir as informações disponíveis sobre cada espaço cultural.

## 📄 Licenças e atribuições

- [Leaflet](https://leafletjs.com/) — biblioteca de mapas.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) — dados cartográficos.
- [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API) — consulta de dados do OpenStreetMap.

Os dados do OpenStreetMap são disponibilizados sob a licença ODbL. A utilização dos servidores públicos de mapas também deve respeitar a política de uso dos tiles.

---

**GeoTeatro © 2026**

*Mais acesso, mais cultura, mais teatro.*
