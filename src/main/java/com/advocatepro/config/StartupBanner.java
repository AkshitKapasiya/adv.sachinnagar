package com.advocatepro.config;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/** Prints clickable local links once the server is ready to accept requests. */
@Component
public class StartupBanner {
    private final Environment env;

    public StartupBanner(Environment env) { this.env = env; }

    @EventListener(ApplicationReadyEvent.class)
    public void ready() {
        String base = "http://localhost:" + env.getProperty("local.server.port", env.getProperty("server.port", "8080"));
        System.out.println();
        System.out.println("  ==================================================");
        System.out.println("   ADVOCATE PRO is running");
        System.out.println("   Website : " + base);
        System.out.println("   Login   : " + base + "/login.html");
        System.out.println("   Stop    : press Ctrl+C in this terminal");
        System.out.println("  ==================================================");
        System.out.println();
    }
}
