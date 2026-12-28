package com.kpit.limas.dao.archunit;


import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import jakarta.persistence.Entity;
import org.junit.jupiter.api.Test;



/**
 * The Class LimasDaoArchUnitTest.
 */
class LimasDaoArchUnitTest {
    
 
    /** The classes. */
    private final JavaClasses classes = new ClassFileImporter().importPackages("com.kpit.limas.dao");

    /**
     * Entities must reside in a entity package.
     */
    @Test
     void entities_must_reside_in_a_entity_package() {
        classes().that().areAnnotatedWith(Entity.class).should()
                .resideInAnyPackage("com.kpit.limas.dao.entity", "com.kpit.limas.dao.config.entity")
                .as("Entities should reside in a package 'com.kpit.limas.dao'").check(classes);

    }

    /**
     * Jpa repository should be an interface.
     */
    @Test
     void jpa_repository_should_be_an_interface() {
        classes().that().resideInAPackage("com.kpit.limas.dao.repository").should().beInterfaces().check(classes);
       
    }

    /**
     * Classes must be annotated with entity 1.
     */
    @Test
     void classes_must_be_annotated_with_Entity1() {
        classes().that().resideInAPackage("com.kpit.limas.dao.config.entity").should().beAnnotatedWith(Entity.class)
                .check(classes);

    }

}
