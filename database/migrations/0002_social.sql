CREATE SCHEMA IF NOT EXISTS social;

CREATE TABLE IF NOT EXISTS flip_flop.post_shares (
  sender_id text NOT NULL,
  recipient_id text NOT NULL,
  item_id text NOT NULL REFERENCES flip_flop.content_items(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (sender_id, recipient_id, item_id)
);

CREATE INDEX IF NOT EXISTS shares_inbox_idx ON flip_flop.post_shares(recipient_id, created_at DESC);

CREATE OR REPLACE FUNCTION social.like_summary()
RETURNS TABLE(item_id text, total bigint, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  SELECT r.item_id, count(*), bool_or(r.user_id = auth.user_id()::text)
  FROM flip_flop.reactions r GROUP BY r.item_id
$$;

CREATE OR REPLACE FUNCTION social.set_like(post text, wanted boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE actor text := auth.user_id()::text;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Login necessário'; END IF;
  IF wanted THEN
    INSERT INTO flip_flop.reactions(user_id,item_id) VALUES(actor,post) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM flip_flop.reactions WHERE user_id=actor AND item_id=post;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION social.send_post(post text, address text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE actor text := auth.user_id()::text;
DECLARE recipient text;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Login necessário'; END IF;
  SELECT u.id::text INTO recipient FROM neon_auth."user" u WHERE lower(u.email)=lower(trim(address)) AND u."emailVerified";
  IF recipient IS NULL THEN RAISE EXCEPTION 'Conta não encontrada'; END IF;
  INSERT INTO flip_flop.post_shares(sender_id,recipient_id,item_id) VALUES(actor,recipient,post)
    ON CONFLICT DO NOTHING;
END $$;

CREATE OR REPLACE FUNCTION social.inbox()
RETURNS TABLE(item_id text, sender_name text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  SELECT s.item_id, u.name::text, s.created_at FROM flip_flop.post_shares s
  LEFT JOIN neon_auth."user" u ON u.id::text=s.sender_id
  WHERE s.recipient_id=auth.user_id()::text ORDER BY s.created_at DESC LIMIT 100
$$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA social FROM PUBLIC;

GRANT USAGE ON SCHEMA social TO authenticated;

GRANT EXECUTE ON FUNCTION social.like_summary(), social.set_like(text,boolean), social.send_post(text,text), social.inbox() TO authenticated;

INSERT INTO flip_flop.content_items(id,kind,category,title,creator,published) VALUES
('balkh-nome-na-receita','carousel','Política','O sol é o mesmo para os três.','Flip Flop',true),
('fosbury-colchao','carousel','Esporte','O salto de costas começa no colchão.','Flip Flop',true),
('terra-reflexo-voyager','carousel','Astronomia','Naquela faixa de luz cabe todo mundo que você conhece.','Flip Flop',true),
('smith-oficina-de-alfinetes','carousel','Economia','Quantas pessoas cabem num alfinete?','Flip Flop',true),
('jacquard-desenho-em-furos','carousel','Design','Para guardar uma flor, o tecelão guardava os furos.','Flip Flop',true),
('machado-a-emenda','carousel','Política','A Câmara aprovou a internação. Com uma exceção.','Flip Flop',true),
('gilman-caderno-escondido','carousel','Literatura','Quando o marido entra, ela esconde o que escreveu.','Flip Flop',true),
('onda-fuji','carousel','Arte','Você viu a onda. Conseguiu achar a montanha?','Flip Flop',true),
('riis-janelas-para-onde','carousel','Urbanismo','Nova York mandou abrir 46 mil janelas. Para onde elas davam?','Flip Flop',true),
('marte-unidade-perdida','carousel','Engenharia','Nove meses de viagem. Um número sem a unidade certa.','Flip Flop',true),
('douglass-aula-interrompida','carousel','Educação','Ele proibiu a aula e explicou ao menino por que aprender a ler.','Flip Flop',true),
('cavalo-entre-passos','carousel','Fotografia','Em qual quadro o cavalo perde o chão?','Flip Flop',true),
('austen-segunda-leitura','carousel','Psicologia','Elizabeth leu a carta depressa demais para entender.','Flip Flop',true),
('som-canal-profundo','carousel','Som','Do outro navio, a 1.450 km, eles ouviram o pulso.','Flip Flop',true),
('twain-piloto-do-rio','carousel','Percepção','O rio ensinou Mark Twain a desconfiar de um belo reflexo.','Flip Flop',true),
('mercator-mapa-viagem','carousel','Matemática','O mapa que orienta o navio também aumenta a Groenlândia.','Flip Flop',true),
('wilde-ouro-na-praca','carousel','Arte','A estátua ficou mais feia a cada pessoa que ajudou.','Flip Flop',true),
('lua-pena-martelo','carousel','Física','Ele levou uma pena de falcão para a Lua.','Flip Flop',true),
('dubois-cartao-recusado','carousel','Sociologia','Na brincadeira da escola, os cartões custavam dez centavos o pacote.','Flip Flop',true),
('estrelas-atras-da-poeira','carousel','Astronomia','Quantas estrelas cabem no escuro desta nuvem?','Flip Flop',true),
('swift-preco-de-uma-crianca','carousel','Economia','A proposta vinha com estimativa de custos. Era uma atrocidade.','Flip Flop',true),
('albert-o-hirschman-organizacoes','carousel','Poder','A reunião ficou mais tranquila depois que os críticos saíram.','Flip Flop',true),
('caroline-criado-perez-dados','carousel','Direitos das mulheres','Antes de bater o carro, alguém escolhe quem vai ao volante.','Flip Flop',true),
('hannah-arendt-acao','carousel','Política','O panfleto pedia um dia sem ônibus. Montgomery ficou 381.','Flip Flop',true),
('rachel-carson-ecologia','carousel','Ciência','Certa manhã, a cidade de Rachel Carson acorda sem canto de pássaros.','Flip Flop',true),
('tim-krabbe-resistencia','carousel','Mentalidade de atleta','Como deixar a bicicleta mais leve sem jogar nada fora?','Flip Flop',true),
('amartya-sen-liberdade-real','carousel','Política','O ônibus é gratuito. Ela consegue entrar?','Flip Flop',true),
('michel-foucault-vigilancia','carousel','Poder','A câmera estava desligada. Mesmo assim, você se comportou.','Flip Flop',true),
('bell-hooks-sexismo','carousel','Direitos das mulheres','Quem ensinou o menino a ter vergonha de pedir colo?','Flip Flop',true),
('albert-camus-absurdo','carousel','Filosofia de vida','Quando a pedra cai, Camus acompanha Sísifo na descida.','Flip Flop',true),
('carl-sagan-evidencia','carousel','Ciência','Sagan guarda um dragão invisível na garagem.','Flip Flop',true),
('karl-polanyi-trabalho','carousel','Política','A fábrica cancelou o turno de segunda. O aluguel vence na terça.','Flip Flop',true),
('anders-ericsson-e-robert-pool-pratica-deliberada','carousel','Mentalidade de atleta','Ele ensaia dez minutos para errar os mesmos três segundos.','Flip Flop',true),
('robert-greene-reputacao','carousel','Poder','Ela reconheceu a própria ideia antes de o diretor terminar a frase.','Flip Flop',true),
('mary-wollstonecraft-educacao','carousel','Direitos das mulheres','Philippa fez a mesma prova de matemática que os homens de Cambridge.','Flip Flop',true),
('marco-aurelio-julgamento','carousel','Filosofia de vida','Duas marcas azuis. Quanto da conversa aconteceu só na sua cabeça?','Flip Flop',true),
('thomas-kuhn-paradigmas','carousel','Ciência','O homem que descobriu Urano anunciou um cometa.','Flip Flop',true),
('friedrich-engels-cidade','carousel','Política','Quanto de Manchester cabia numa vitrine?','Flip Flop',true),
('carol-dweck-aprendizagem','carousel','Mentalidade de atleta','Na estreia, chamaram a menina de fenômeno. Na corrida seguinte, ela ficou em casa.','Flip Flop',true),
('sun-tzu-estrategia','carousel','Poder','Você ganhou a cidade. O que sobrou dela?','Flip Flop',true),
('simone-de-beauvoir-socializacao','carousel','Direitos das mulheres','Por que o vestido dela precisava voltar limpo?','Flip Flop',true),
('karl-popper-refutacao','carousel','Ciência','Antes de plantar, ela anota o que espera colher.','Flip Flop',true),
('paulo-freire-educacao','carousel','Política','A prova sobre transporte público acabou. O ônibus continua atrasado.','Flip Flop',true),
('andre-agassi-identidade','carousel','Mentalidade de atleta','Aos sete anos, Andre Agassi já enfrentava um dragão.','Flip Flop',true),
('nicolau-maquiavel-conselho','carousel','Poder','Os conselheiros descobriam o plano quando já estavam cumprindo a ordem.','Flip Flop',true),
('seneca-tempo','carousel','Filosofia de vida','Às sete, sua agenda parecia vazia.','Flip Flop',true),
('virginia-woolf-autonomia','carousel','Direitos das mulheres','Duas escritoras têm uma ideia. Só uma tem a chave.','Flip Flop',true),
('charles-darwin-selecao-natural','carousel','Ciência','Antes de ler, procure as mariposas no tronco.','Flip Flop',true),
('karl-marx-mercadoria','carousel','Política','Quem decidiu quanto vale esta mesa?','Flip Flop',true),
('w-timothy-gallwey-jogo-interior','carousel','Mentalidade de atleta','Quanto mais ele corrigia o saque, pior sacava.','Flip Flop',true),
('epicteto-controle','carousel','Filosofia de vida','O imperador mandou um senador ficar em casa.','Flip Flop',true),
('hangar-vazio','carousel','Decisões','O avião que faltava','Flip Flop',true),
('navio-de-teseu','carousel','Filosofia','O navio de Teseu','Flip Flop',true),
('efeito-cobra','carousel','História','Uma cobra morta, uma moeda','Flip Flop',true)
ON CONFLICT (id) DO NOTHING;
