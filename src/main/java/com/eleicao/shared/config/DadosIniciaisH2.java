package com.eleicao.shared.config;

import com.eleicao.auth.domain.Usuario;
import com.eleicao.auth.repository.UsuarioRepository;
import com.eleicao.cadastro.domain.Partido;
import com.eleicao.cadastro.repository.PartidoRepository;
import com.eleicao.shared.domain.Perfil;
import java.sql.Connection;
import java.util.List;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Semeia os dados iniciais quando o banco é o H2 em memória.
 *
 * No MySQL os dados vêm das migrations (V2: Chefe da Seção, V3: partidos). Como o perfil local
 * de demonstração roda com H2 e Flyway desligado, o schema é criado pelo Hibernate mas as
 * migrations não rodam — sem isso não haveria como fazer login nem cadastrar candidatos.
 *
 * A checagem pelo produto do banco garante que os testes de integração (MySQL/Testcontainers)
 * continuam com o banco limpo, controlado pelas migrations.
 */
@Component
@RequiredArgsConstructor
public class DadosIniciaisH2 implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DadosIniciaisH2.class);

    private final DataSource dataSource;
    private final UsuarioRepository usuarioRepository;
    private final PartidoRepository partidoRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        try (Connection conexao = dataSource.getConnection()) {
            if (!"H2".equalsIgnoreCase(conexao.getMetaData().getDatabaseProductName())) {
                return;
            }
        }

        semearChefe();
        semearPartidos();
    }

    private void semearChefe() {
        if (usuarioRepository.existsByLogin("chefe")) {
            return;
        }

        usuarioRepository.save(Usuario.builder()
                .nome("Chefe da Seção")
                .login("chefe")
                .senhaHash(passwordEncoder.encode("admin123"))
                .perfil(Perfil.CHEFE_SECAO)
                .build());

        log.info("H2: usuário de demonstração criado (chefe / admin123)");
    }

    private void semearPartidos() {
        if (partidoRepository.count() > 0) {
            return;
        }

        List<Partido> partidos = List.of(
                partido(10, "REPUBLICANOS", "REPUBLICANOS"),
                partido(11, "PP", "PROGRESSISTAS"),
                partido(12, "PDT", "PARTIDO DEMOCRÁTICO TRABALHISTA"),
                partido(13, "PT", "PARTIDO DOS TRABALHADORES"),
                partido(14, "MISSÃO", "PARTIDO MISSÃO"),
                partido(15, "MDB", "MOVIMENTO DEMOCRÁTICO BRASILEIRO"),
                partido(16, "PSTU", "PARTIDO SOCIALISTA DOS TRABALHADORES UNIFICADO"),
                partido(18, "REDE", "REDE SUSTENTABILIDADE"),
                partido(20, "PODE", "PODEMOS"),
                partido(21, "PCB", "PARTIDO COMUNISTA BRASILEIRO"),
                partido(22, "PL", "PARTIDO LIBERAL"),
                partido(23, "CIDADANIA", "CIDADANIA"),
                partido(25, "PRD", "PARTIDO RENOVAÇÃO DEMOCRÁTICA"),
                partido(27, "DC", "DEMOCRACIA CRISTÃ"),
                partido(28, "PRTB", "PARTIDO RENOVADOR TRABALHISTA BRASILEIRO"),
                partido(29, "PCO", "PARTIDO DA CAUSA OPERÁRIA"),
                partido(30, "NOVO", "PARTIDO NOVO"),
                partido(33, "MOBILIZA", "MOBILIZAÇÃO NACIONAL"),
                partido(35, "DEMOCRATA", "DEMOCRATA"),
                partido(36, "AGIR", "AGIR"),
                partido(40, "PSB", "PARTIDO SOCIALISTA BRASILEIRO"),
                partido(43, "PV", "PARTIDO VERDE"),
                partido(44, "UNIÃO", "UNIÃO BRASIL"),
                partido(45, "PSDB", "PARTIDO DA SOCIAL DEMOCRACIA BRASILEIRA"),
                partido(50, "PSOL", "PARTIDO SOCIALISMO E LIBERDADE"),
                partido(55, "PSD", "PARTIDO SOCIAL DEMOCRÁTICO"),
                partido(65, "PCdoB", "PARTIDO COMUNISTA DO BRASIL"),
                partido(70, "AVANTE", "AVANTE"),
                partido(77, "SOLIDARIEDADE", "SOLIDARIEDADE"),
                partido(80, "UP", "UNIDADE POPULAR"));

        partidoRepository.saveAll(partidos);
        log.info("H2: {} partidos de demonstração criados", partidos.size());
    }

    private Partido partido(int numero, String sigla, String nome) {
        return Partido.builder().numero(numero).sigla(sigla).nome(nome).build();
    }
}
