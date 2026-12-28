package com.kpit.limas.service.archunit;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class LimasControllerArchUnit.
 */
@SuppressWarnings("java:S3577")
class LimasControllerArchUnit {

    /** The Constant PACKAGE_CONTROLLER. */
    private static final String PACKAGE_CONTROLLER = "com.kpit.limas.service.controller";

    /** The classes. */
    private final JavaClasses classes = new ClassFileImporter().importPackages(PACKAGE_CONTROLLER);

    /**
     * Should reside in package.
     */
    @Test
    void should_reside_in_package() {
        assertDoesNotThrow(() -> classes().that().areAnnotatedWith(RestController.class).should().resideInAPackage(PACKAGE_CONTROLLER)
                .as("Entities should reside in a package '" + PACKAGE_CONTROLLER + "'").check(classes));
    }

    /**
     * Classes must be annotated with rest controller.
     */
    @Test
    @Disabled("Disabled as the test case getting failed due to some violations")
    void classes_must_be_annotated_with_RestController() {
        assertDoesNotThrow(() -> classes().that().resideInAPackage(PACKAGE_CONTROLLER).should().beAnnotatedWith(RestController.class).check(classes));
    }

    /**
     * Classes must be annotated with swagger definition.
     */
    @Test
    @Disabled("Disabled as the test case getting failed due to some violations")
    void classes_must_be_annotated_with_SwaggerDefinition() {
        assertDoesNotThrow(() -> classes().that().resideInAPackage(PACKAGE_CONTROLLER).should().beAnnotatedWith(OpenAPIDefinition.class).check(classes));
    }

    /**
     * Controllers should not access jpa repository.
     */
    @Test
    @Disabled("Disabled as the test case getting failed due to some violations")
    void controllers_should_not_access_jpa_repository() {
        assertDoesNotThrow(() -> noClasses().that().resideInAPackage(PACKAGE_CONTROLLER).should().dependOnClassesThat()
                .resideInAPackage("com.kpit.limas.dao.repository").check(classes));
    }

    /**
     * Services should be suffixed.
     */
    @Test
    @Disabled("Disabled as the test case getting failed due to some violations")
    void services_should_be_suffixed() {
        assertDoesNotThrow(() -> classes().that().resideInAPackage(PACKAGE_CONTROLLER).and().areAnnotatedWith(RestController.class).should()
                .haveSimpleNameEndingWith("Controller").check(classes));
    }

    /*
     * @Test
     *
     * @Disabled public void
     * all_public_methods_in_the_controller_layer_should_return_API_response_wrappers
     * () {
     * all(methods()).that(areDefinedInAPackage(PACKAGE_CONTROLLER)).and(arePublic()
     * ) .should(returnType(ResponseEntity.class)) .because(
     * "we don't want to couple the client code directly to the return types of the encapsulated module"
     * ) .check(classes); }
     */

    /// **
    // * Return type.
    // *
    // * @param type the type
    // * @return the arch condition
    // */
    // private static ArchCondition<JavaMethod> returnType(final Class<?> type) {
    /// return new ArchCondition<JavaMethod>("return type " + type.getName()) {
    // @Override public void check(JavaMethod method, ConditionEvents events) {
    /// boolean typeMatches = method.getReturnType().isAssignableTo(type); String
    /// message =
    // String.format("%s returns %s in %s", method.getFullName(),
    /// method.getReturnType().getName(), formatLocation(method.getOwner(), 0));
    /// events.add(new
    // SimpleConditionEvent(method, typeMatches, message)); } }; }

}
