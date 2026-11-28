package dev.andressa.api.claims;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ClaimController.class)
class ClaimControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ClaimService service;

    @Test
    void deveListarAfirmacoesNaOrdemSemExporOId() throws Exception {
        when(service.listarEmOrdem()).thenReturn(List.of(
                new Claim("api-rest", "APIs REST", (short) 1),
                new Claim("fila-estados", "Fila e máquina de estados", (short) 2)
        ));

        mockMvc.perform(get("/api/claims"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].slug").value("api-rest"))
                .andExpect(jsonPath("$[0].titulo").value("APIs REST"))
                .andExpect(jsonPath("$[1].ordem").value(2))
                .andExpect(jsonPath("$[0].id").doesNotExist());

        verify(service).listarEmOrdem();
    }
}