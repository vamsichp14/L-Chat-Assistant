package com.kpit.limas.service.archunit;

import static com.tngtech.archunit.library.GeneralCodingRules.NO_CLASSES_SHOULD_THROW_GENERIC_EXCEPTIONS;
import static com.tngtech.archunit.library.GeneralCodingRules.NO_CLASSES_SHOULD_USE_JAVA_UTIL_LOGGING;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;


/**
 * The Class LimasServiceCodingRulesTest.
 */
class LimasServiceCodingRulesTest {

    /** The classes. */
    private final JavaClasses classes = new ClassFileImporter().importPackages("com.kpit.limas.service");

    // @Test
    /**
     * Classes should not throw generic exceptions.
     */
    // Need to replace generic exceptions to custom exceptions
    public void classes_should_not_throw_generic_exceptions() {
        NO_CLASSES_SHOULD_THROW_GENERIC_EXCEPTIONS.check(classes);
    }

    /**
     * Classes should not use java util logging.
     */
    @Test
     void classes_should_not_use_java_util_logging() {
        NO_CLASSES_SHOULD_USE_JAVA_UTIL_LOGGING.check(classes);
    }

}
