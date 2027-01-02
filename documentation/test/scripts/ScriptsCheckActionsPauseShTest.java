import java.nio.file.Files;
import java.nio.file.Path;

/** Failed lookups must fail the audit without skipping later repositories. */
public final class ScriptsCheckActionsPauseShTest {
    public static void main(String[] args) throws Exception {
        Path bin = Files.createTempDirectory("offline audit ");
        Path gh = Files.writeString(bin.resolve("gh"), "#!/bin/sh\nexit 1\n");
        try {
            if (!gh.toFile().setExecutable(true)) throw new AssertionError("Cannot create fixture");
            var builder = new ProcessBuilder("bash", "documentation/scripts/check-actions-pause.sh").redirectErrorStream(true);
            builder.environment().clear();
            builder.environment().put("PATH", bin + ":/usr/bin:/bin");
            var child = builder.start();
            var lines = child.inputReader().lines().toList();
            if (child.waitFor() != 1 || lines.size() != 17
                    || !lines.contains("GeeAgentBusinessLogicImpl could not be verified")
                    || !lines.contains("GeeAgentIntegrationTests could not be verified")
                    || !lines.contains("GeeAgentPatientJourneyTests could not be verified")
                    || !lines.contains("ProjectGeeKiroCrew could not be verified")
                    || !lines.contains("GeeRemoteProcedureCallContracts could not be verified")
                    || !lines.contains("GeeBackendService could not be verified")
                    || !lines.contains("GeeDeveloperTools could not be verified")
                    || !lines.contains("GeeTestingPlatform could not be verified")) throw new AssertionError(lines);
        } finally {
            Files.delete(gh);
            Files.delete(bin);
        }
    }
}
