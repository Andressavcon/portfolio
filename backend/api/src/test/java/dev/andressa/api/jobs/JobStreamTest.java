package dev.andressa.api.jobs;

import dev.andressa.api.ContainersConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(ContainersConfig.class)
class JobStreamTest {

    @LocalServerPort
    private int port;

    @Autowired
    private JobService service;

    @Test
    void streamsStatesUntilTheJobIsDone() throws Exception {
        UUID id = service.create(false).getId();

        HttpResponse<String> response = open(id);
        List<String> events = eventsOf(response);

        assertThat(response.headers().firstValue("Content-Type").orElseThrow())
                .startsWith("text/event-stream");
        assertThat(events).hasSizeGreaterThan(1);
        assertThat(events.getLast()).contains("\"DONE\"");
    }

    @Test
    void sendsOnlyTheFinalStateWhenTheJobIsAlreadyDone() throws Exception {
        UUID id = service.create(false).getId();
        open(id);

        List<String> events = eventsOf(open(id));

        assertThat(events).hasSize(1);
        assertThat(events.getFirst()).contains("\"DONE\"");
    }

    @Test
    void returnsNotFoundForUnknownJob() throws Exception {
        assertThat(open(UUID.randomUUID()).statusCode()).isEqualTo(404);
    }

    private HttpResponse<String> open(UUID id) throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + "/api/jobs/" + id + "/stream"))
                .timeout(Duration.ofSeconds(30))
                .build();
        return HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
    }

    private List<String> eventsOf(HttpResponse<String> response) {
        return response.body().lines()
                .filter(line -> line.startsWith("data:"))
                .toList();
    }
}