package com.kpit.limas.service;

import org.junit.jupiter.api.MethodOrderer.OrderAnnotation;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.TestInstance.Lifecycle;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import org.springframework.test.context.ActiveProfiles;


/**
 * The Class AbstractLimasServiceTest.
 */
@SpringBootTest(classes = LimasServiceApplication.class)
@Import(PermitAllSecurityConfig.class) 
@DirtiesContext(classMode = ClassMode.BEFORE_CLASS)
@ActiveProfiles({ "testing" })
@TestInstance(Lifecycle.PER_CLASS)
@TestMethodOrder(OrderAnnotation.class)
public abstract class AbstractLimasServiceTest {

}
