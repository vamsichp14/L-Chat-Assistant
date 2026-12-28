package com.kpit.limas.service.archunit;

import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;

/**
 * The Class LayeredArchitectureTest.
 */
class LayeredArchitectureTest {

    /** The classes. */
    private final JavaClasses classes = new ClassFileImporter().importPackages("com.kpit.limas.service.api.impl", "com.kpit.limas.service.controller",
            "com.kpit.limas.dao.repository");

    /**
     * Layer dependencies are respected.
     */
    @Test
     void layer_dependencies_are_respected() {
        layeredArchitecture().consideringAllDependencies().layer("Controllers").definedBy("..controller..").layer("Services")
                .definedBy("..service..").layer("Persistence")
                .definedBy("..repository..")

                .whereLayer("Controllers").mayNotBeAccessedByAnyLayer().whereLayer("Services").mayOnlyBeAccessedByLayers("Controllers").whereLayer("Persistence")
                .mayOnlyBeAccessedByLayers("Services")

                .check(classes);
    }

}
