# 🚀 SISTEMA ARPB

![Status do Projeto](https://img.shields.io/badge/Status-Concluído-success)
![Docker](https://img.shields.io/badge/Docker-Available-blue)
![License](https://img.shields.io/badge/License-MIT-green)

> Aplicação web para gerenciamento de chamados técnicos, registro de transferências de documentos e processamento de dados massivos (CSV).

---

## 📖 Visão Geral

Desenvolvido durante o estágio supervisionado, o **Sistema ARPB** é uma solução Full Stack projetada para resolver gargalos de comunicação interna e manipulação de dados. O projeto adota uma arquitetura moderna baseada em microsserviços via Docker, garantindo isolamento entre o Frontend (SPA) e o Backend (API REST).

### 🎯 Principais Funcionalidades

| Módulo | Funcionalidades |
| :--- | :--- |
| **🎫 Chamados** | Abertura, fechamento e acompanhamento de tickets de suporte TI. |
| **📂 Transferências** | Registro auditável de trâmite de documentos entre setores, com geração de comprovantes (PDF/DOCX). |
| **📊 Processamento** | Filtragem de alta performance de arquivos CSV utilizando **DuckDB** para grandes volumes de dados. |
| **🔐 Segurança** | Autenticação via JWT, rotas protegidas e comunicação via Reverse Proxy (Nginx). |

## 📸 Screenshots

| Tela de Login | Dashboard Principal | Edição de Perfil |
| :---: | :---: | :---: |
| <img src="./screenshots/login.png" width="100%" style="border-radius: 5px;"> | <img src="./screenshots/homepage.png" width="100%" style="border-radius: 5px;"> | <img src="./screenshots/editinfo.png" width="100%" style="border-radius: 5px;"> |

---

## 🛠️ Tecnologias Utilizadas

O projeto foi construído utilizando as seguintes ferramentas:

### Backend
* ![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=flat&logo=node.js&logoColor=white) **Node.js & Express**: API RESTful.
* ![MySQL](https://img.shields.io/badge/mysql-4479A1?style=flat&logo=mysql&logoColor=white) **MySQL**: Banco de dados relacional.
* **DuckDB & Fast-CSV**: Motor OLAP para processamento eficiente de dados.
* **JWT**: JSON Web Token para autenticação stateless.

### Frontend
* ![React](https://img.shields.io/badge/react-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB) **React.js**: Biblioteca para construção da interface.
* ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=flat&logo=vite&logoColor=white) **Vite**: Build tool e bundler.
* **Axios**: Cliente HTTP.

### DevOps & Infraestrutura
* ![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=flat&logo=docker&logoColor=white) **Docker & Docker Compose**: Containerização e orquestração.
* ![Nginx](https://img.shields.io/badge/nginx-%23009639.svg?style=flat&logo=nginx&logoColor=white) **Nginx**: Servidor web e Reverse Proxy.

---

## 📂 Estrutura do Projeto

<details>
<summary><b>Clique para expandir a árvore de arquivos</b></summary>

```bash
ESTAGIO-APP/
│
├── backend/                  # API Node.js
│   ├── controllers/          # Lógica das rotas
│   ├── db/                   # Configuração do banco
│   ├── middlewares/          # Auth, validações, etc.
│   ├── models/               # Regras de negócio
│   ├── routes/               # Endpoints da API
│   ├── templates/            # Modelos para PDF/DOCX
│   ├── utils/                # Funções auxiliares (DuckDB, etc.)
│   ├── Dockerfile            # Imagem do Backend
│   └── server.js             # Entry point
│
├── frontend/                 # Aplicação React
│   ├── src/
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── Pages/            # Telas da aplicação
│   │   └── services/         # Integração com API (Axios)
│   └── Dockerfile            # Imagem do Frontend
│
├── mysql-init/               # Scripts SQL iniciais
├── nginx/                    # Configuração do Proxy
└── docker-compose.yml        # Orquestração dos containers
```
</details>

---

## 🚀 Como rodar o projeto

Para executar este projeto, você não precisa instalar o Node.js ou MySQL na sua máquina, apenas o Docker. O ambiente é totalmente containerizado.

### Pré-requisitos

* **[Docker Desktop](https://www.docker.com/products/docker-desktop/)**: Essencial para rodar os containers (Windows/Mac).
* **[Git](https://git-scm.com/downloads)**: Para clonar o repositório.

<details>
<summary><b>🐧 Guia de Instalação Docker Engine (Ubuntu/Linux CLI)</b></summary>
<br>

> *Use estes comandos apenas se você estiver em um ambiente Linux Server (sem interface) ou preferir instalar via terminal.*

1. **Prepare o Repositório `apt` do Docker:**
```bash
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
```

2. **Instale os pacotes do Docker:**
```bash
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

3. **Inicie o Docker:**
```bash
sudo systemctl start docker
```

4. **Verifique se o Docker está rodando:**
```bash
sudo systemctl status docker
```

5. **Teste a instalação:**
```bash
sudo docker run hello-world
```

Se encontrar dificuldades, acesse a [**Documentação oficial**](https://docs.docker.com/engine/install/ubuntu/).
</details>

### 👣 Passo a passo

1.  **Clone o repositório**
    Abra o seu terminal e rode:

    ```bash
    git clone https://github.com/davidrtc14/estagio-app.git
    cd estagio-app
    ```

2.  **Inicie o Docker**
    * **Windows/Mac:** Abra o "Docker Desktop".
    * **Linux:** Certifique-se de que o serviço está rodando.

3.  **Suba os containers**
    Este comando irá baixar as imagens e iniciar o ambiente:

    ```bash
    docker compose up --build
    ```
    
    > **Opção Desanexada:** Para rodar em background (liberando o terminal), adicione a flag `-d`:
    > ```bash
    > docker compose up --build -d
    > ```

4.  **Acesse a aplicação**
    * **Frontend:** `http://localhost`
    * **Backend (API):** `http://localhost/api`

---

## 📡 Acesso via Rede Local

Para acessar de outro dispositivo na mesma rede:

* **Windows:** `ipconfig` (Procure por IPv4)
* **Linux:** `ip a`

**Exemplo:** `http://192.168.0.8`

---

## 💡 Observações Técnicas

* **Ambiente Padronizado:** O uso do **Docker** garante que o projeto funcione exatamente da mesma maneira na sua máquina, no servidor de produção ou no computador do professor/avaliador.
* **Reverse Proxy:** O **Nginx** gerencia as requisições, servindo os arquivos estáticos do React e redirecionando chamadas `/api` para o backend, facilitando a segurança e o CORS.
* **Objetivo:** Projeto focado no aprendizado de Backend, APIs REST, JWT e orquestração de containers.

---

## ❓ Comandos Úteis e FAQ

**1. Como ver os containers rodando?**
```bash
docker ps -a
```

**2. Como ver os logs de um container específico?**
```bash
docker logs <nome_do_container>
```

**3. Como parar a aplicação?**
```bash
docker compose down
```

**4. Como acessar o banco MySQL via terminal?**
```bash
docker exec -it my-mysql mysql -u root -p
# Digite a senha quando solicitado (padrão no docker-compose)
```
Dentro do MySQL: `use app-db;`

**5. Como fazer Backup e Restore do banco?**

* **Backup (Dump):**
    ```bash
    docker exec my-mysql mysqldump -u root -proot app-db > backup.sql
    ```
    > *Isso cria um arquivo `backup.sql` na raiz do projeto contendo todos os dados do banco.*

* **Restaurar (Restore):**
    ```bash
    # 1. Derrube a aplicação e remova o volume antigo (para limpar o banco)
    docker compose down
    docker volume rm estagio-app_db_data
    
    # 2. Suba a aplicação novamente (banco vazio)
    docker compose up -d

    # 3. Importe o backup
    docker exec -i my-mysql mysql -u root -proot app-db < backup.sql
    ```

---

## 👤 Autor

**David Ramalho Teixeira de Carvalho**

Projeto desenvolvido para fins educacionais e documentação de estágio supervisionado.

* 💼 [LinkedIn](https://www.linkedin.com/in/davidrtc14/)
* 💻 [GitHub](https://github.com/davidrtc14)
* ✉️ [Email](mailto:davidrtc14@gmail.com)

---
