package com.kpit.limas.service.archunit;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;

import com.kpit.limas.service.api.IgenericService;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.stereotype.Service;



/**
 * The Class LimasServiceArchUnit.
 */
@SuppressWarnings("java:S3577")
class LimasServiceArchUnit {

    /** The Constant PACKAGE_SERVICE_API. */
    private static final String PACKAGE_SERVICE_API = "com.kpit.limas.service.api";

    /** The Constant PACKAGE_SERVICE_API_IMPL. */
    private static final String PACKAGE_SERVICE_API_IMPL = "com.kpit.limas.service.api.impl";

    /** The api interfaceclasses. */
    private final JavaClasses apiInterfaceclasses = new ClassFileImporter().importPackages(PACKAGE_SERVICE_API);

    /** The api implclasses. */
    private final JavaClasses apiImplclasses = new ClassFileImporter().importPackages(PACKAGE_SERVICE_API_IMPL);

    /**
     * Service api class should be an interface.
     */
    @Test
     void service_api_class_should_be_an_interface() {
        classes().that().resideInAPackage(PACKAGE_SERVICE_API).should().beInterfaces().check(apiInterfaceclasses);
    }

    /**
     * Service api class should extend generic service.
     */
    @Test
    @Disabled("this test case has been disabled")
     void service_api_class_should_extend_generic_service() {
        classes().that().resideInAPackage(PACKAGE_SERVICE_API).should().beAssignableTo(IgenericService.class)
                .check(apiInterfaceclasses);
    }

    /**
     * Service should reside in package.
     */
    @Test
     void service_should_reside_in_package() {
        classes().that().areAnnotatedWith(Service.class).should().resideInAPackage(PACKAGE_SERVICE_API_IMPL)
                .as("Entities should reside in a package '" + PACKAGE_SERVICE_API_IMPL + "'").check(apiImplclasses);

    }

    /**
     * Service api impl class should be annotated with service.
     */
    @Test
    @Disabled("this test case has been disabled")
     void service_api_impl_class_should_be_annotated_with_service() {
        classes().that().resideInAPackage(PACKAGE_SERVICE_API_IMPL).should().beAnnotatedWith(Service.class)
                .check(apiImplclasses);
    }

    /**
     * Services should be suffixed.
     */
    @Test
    @Disabled("disabled")
     void services_should_be_suffixed() {
        classes().that().resideInAPackage(PACKAGE_SERVICE_API_IMPL).and().areAnnotatedWith(Service.class).should()
                .haveSimpleNameEndingWith("ServiceImpl").check(apiImplclasses);
    }

    /*
     * @Test public void jpa_repository_should_be_accessed_by_only_service() { classes().that().resideInAPackage("com.kpit.limas.dao.repository").should().
     * onlyBeAccessed().byClassesThat() .resideInAnyPackage(PACKAGE_SERVICE_API_IMPL).check(apiImplclasses); }
     */

}
