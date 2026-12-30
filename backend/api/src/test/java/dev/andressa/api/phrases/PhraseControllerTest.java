package dev.andressa.api.phrases;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PhraseController.class)
class PhraseControllerTest {

    private static final UUID ID = UUID.randomUUID();

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PhraseService service;

    @Test
    void createsPhrase() throws Exception {
        Phrase phrase = new Phrase("one");
        when(service.create("one")).thenReturn(phrase);

        mockMvc.perform(post("/api/phrases").contentType(MediaType.APPLICATION_JSON).content(json("one")))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/phrases/" + phrase.getId()))
                .andExpect(jsonPath("$.content").value("one"));
    }

    @Test
    void rejectsBlankAndLongContent() throws Exception {
        for (String invalid : new String[]{"  ", "a".repeat(Phrase.MAX_LENGTH + 1)}) {
            mockMvc.perform(post("/api/phrases").contentType(MediaType.APPLICATION_JSON).content(json(invalid)))
                    .andExpect(status().isBadRequest());
        }

        verifyNoInteractions(service);
    }

    @Test
    void returnsNotFoundForUnknownPhrase() throws Exception {
        when(service.edit(ID, "two")).thenReturn(Optional.empty());

        mockMvc.perform(put("/api/phrases/" + ID).contentType(MediaType.APPLICATION_JSON).content(json("two")))
                .andExpect(status().isNotFound());
    }

    @Test
    void returnsConflictForSimultaneousEdit() throws Exception {
        when(service.edit(ID, "two")).thenThrow(new OptimisticLockingFailureException("stale"));

        mockMvc.perform(put("/api/phrases/" + ID).contentType(MediaType.APPLICATION_JSON).content(json("two")))
                .andExpect(status().isConflict());
    }

    @Test
    void allowsEditFromTheSite() throws Exception {
        mockMvc.perform(options("/api/phrases/" + ID)
                        .header("Origin", "https://www.andressavcon.com.br")
                        .header("Access-Control-Request-Method", "PUT"))
                .andExpect(status().isOk());
    }

    private static String json(String content) {
        return "{\"content\":\"" + content + "\"}";
    }
}