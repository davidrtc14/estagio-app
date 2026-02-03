CREATE TABLE IF NOT EXISTS setores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) UNIQUE NOT NULL,
    descricao_setor VARCHAR(255) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    userpassword VARCHAR(255) NOT NULL,
    setor_id INT NOT NULL,
    pfp_path VARCHAR(255) DEFAULT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_setor FOREIGN KEY (setor_id) REFERENCES setores(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chamados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT NOT NULL,
    usuario_nome VARCHAR(100) NOT NULL,
    usuario_id INT NOT NULL,
    setor_id INT NOT NULL,
    chamado_status BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_chamado_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    CONSTRAINT fk_chamado_setor FOREIGN KEY (setor_id) REFERENCES setores(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS solicitacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_documento VARCHAR(255) NOT NULL,
    descricao TEXT,
    quantidade INT NOT NULL,
    setor_remetente_id INT NOT NULL,
    setor_destinatario_id INT NOT NULL,
    requerente_id INT NOT NULL,
    observacoes TEXT,
    solicitacao_status BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (setor_remetente_id) REFERENCES setores(id),
    FOREIGN KEY (setor_destinatario_id) REFERENCES setores(id),
    FOREIGN KEY (requerente_id) REFERENCES usuarios(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO setores (nome, descricao_setor) VALUES
('Presidência', 'Presidência'),
('Ass. Técnica', 'Assessoria Técnica'),
('GEGC', 'Gerência Executiva de Gás Canalizado'),
('GEEE', 'Gerência Executiva de Energia Elétrica'),
('GERET', 'Gerência Executiva de Regulação e Estudos Tarifários'),
('GEAF', 'Gerência Executiva de Administração e Finanças'),
('DECAF', 'Diretoria Executiva de Controle Administrativo Financeiro'),
('DEFC', 'Diretoria Executiva de Fiscalização e Controle'),
('DERAI', 'Diretoria Executiva de Regulação e Articulação Institucional'),
('Ouvidoria', 'Ouvidoria'),
('Protocolo', 'Protocolo'),
('TI', 'TI');

UPDATE setores
SET nome = CONVERT(BINARY(CONVERT(nome USING latin1)) USING utf8mb4),
    descricao_setor = CONVERT(BINARY(CONVERT(descricao_setor USING latin1)) USING utf8mb4);

