package com.kpit.limas.service.service;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import com.kpit.limas.dto.ReportDeletedConfigDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfloatingLicenseConfigHistoryService;
import com.kpit.limas.service.api.impl.FloatingLicenseConfigHistoryServiceImpl;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

/**
 * The Class FloatingLicenseConfigHistoryServiceImplTest.
 */
class FloatingLicenseConfigHistoryServiceImplTest extends AbstractLimasServiceTest {

    /** The floating license config history service. */
    @Autowired
    private IfloatingLicenseConfigHistoryService floatingLicenseConfigHistoryService;

    @Mock
    FloatingLicenseConfigHistoryServiceImpl configHistoryServiceImpl;

    /** The floating license config history list. */
    private final List<FloatingLicenseConfigHistory> floatingLicenseConfigHistoryList = new ArrayList<>();

    /** The pageable. */
    private Pageable pageable;

    /** The mock response. */
    @Autowired
    HttpServletResponse mockResponse;

    /**
     * Inits the.
     */
    @BeforeAll
    public void init() {
        final FloatingLicenseConfigHistory floatingLicenseConfigHistory = new FloatingLicenseConfigHistory();
        floatingLicenseConfigHistory.setFloatingLicenseConfigId(1);
        floatingLicenseConfigHistory.setVersionId(2);
        floatingLicenseConfigHistory.setEnabled(false);
        floatingLicenseConfigHistory.setExpirationDate(new Date());
        floatingLicenseConfigHistory.setMaintenanceDate(new Date());
        floatingLicenseConfigHistory.setCreatedDate(new Date());
        floatingLicenseConfigHistory.setModifiedDate(new Date());
        floatingLicenseConfigHistory.setGroupName("Test-Group1");
        floatingLicenseConfigHistory.setProductProfileName("Test-Profile1");
        floatingLicenseConfigHistory.setProfileRoleName("Test-Role1");
        floatingLicenseConfigHistory.setCreatedBy("Test-User1");
        floatingLicenseConfigHistory.setDeletedBy("Test-User1");
        floatingLicenseConfigHistory.setNumberOfOccupiedLicenses(10);
        floatingLicenseConfigHistory.setMaxCheckoutTimeInHours(2);
        floatingLicenseConfigHistory.setAvailableForCheckout(true);
        floatingLicenseConfigHistory.setFeatureName("Test-Feature1");
        floatingLicenseConfigHistory.setFeatureVersion("1.1.1");
        floatingLicenseConfigHistoryList.add(floatingLicenseConfigHistory);

        final FloatingLicenseConfigHistory floatingLicenseConfigHistory1 = new FloatingLicenseConfigHistory();
        floatingLicenseConfigHistory1.setFloatingLicenseConfigId(2);
        floatingLicenseConfigHistory1.setVersionId(2);
        floatingLicenseConfigHistory1.setEnabled(false);
        floatingLicenseConfigHistory1.setExpirationDate(new Date());
        floatingLicenseConfigHistory1.setMaintenanceDate(new Date());
        floatingLicenseConfigHistory1.setCreatedDate(new Date());
        floatingLicenseConfigHistory1.setModifiedDate(new Date());
        floatingLicenseConfigHistory1.setGroupName("Test-Group1");
        floatingLicenseConfigHistory1.setProductProfileName("Test-Profile2");
        floatingLicenseConfigHistory1.setProfileRoleName("Test-Role2");
        floatingLicenseConfigHistory1.setCreatedBy("Test-User2");
        floatingLicenseConfigHistory1.setDeletedBy("Test-User2");
        floatingLicenseConfigHistory1.setNumberOfOccupiedLicenses(10);
        floatingLicenseConfigHistory1.setMaxCheckoutTimeInHours(2);
        floatingLicenseConfigHistory1.setAvailableForCheckout(true);
        floatingLicenseConfigHistory1.setFeatureName("Test-Feature2");
        floatingLicenseConfigHistory1.setFeatureVersion("1.1.2");
        floatingLicenseConfigHistoryList.add(floatingLicenseConfigHistory1);

        final FloatingLicenseConfigHistory floatingLicenseConfigHistory2 = new FloatingLicenseConfigHistory();
        floatingLicenseConfigHistory2.setFloatingLicenseConfigId(3);
        floatingLicenseConfigHistory2.setVersionId(2);
        floatingLicenseConfigHistory2.setEnabled(false);
        floatingLicenseConfigHistory2.setExpirationDate(new Date());
        floatingLicenseConfigHistory2.setMaintenanceDate(new Date());
        floatingLicenseConfigHistory2.setCreatedDate(new Date());
        floatingLicenseConfigHistory2.setModifiedDate(new Date());
        floatingLicenseConfigHistory2.setGroupName("Test-Group1");
        floatingLicenseConfigHistory2.setProductProfileName("Test-Profile3");
        floatingLicenseConfigHistory2.setProfileRoleName("Test-Role3");
        floatingLicenseConfigHistory2.setCreatedBy("Test-User3");
        floatingLicenseConfigHistory2.setDeletedBy("Test-User3");
        floatingLicenseConfigHistory2.setNumberOfOccupiedLicenses(10);
        floatingLicenseConfigHistory2.setMaxCheckoutTimeInHours(2);
        floatingLicenseConfigHistory2.setAvailableForCheckout(true);
        floatingLicenseConfigHistory2.setFeatureName("Test-Feature3");
        floatingLicenseConfigHistory2.setFeatureVersion("1.1.3");

        floatingLicenseConfigHistoryList.add(floatingLicenseConfigHistory2);
        pageable = PageRequest.of(0, 10);
    }

    /**
     * Test save floating license config history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testSaveFloatingLicenseConfigHistory() throws LimasException {
        for (final FloatingLicenseConfigHistory config : floatingLicenseConfigHistoryList) {
            final FloatingLicenseConfigHistory tempConfig = floatingLicenseConfigHistoryService.save(config);
            assertTrue(tempConfig.getId() > 0);
        }
    }


    /**
     * Test update floating license config history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testUpdateFloatingLicenseConfigHistory() throws LimasException {
        floatingLicenseConfigHistoryList.get(0).setFloatingLicenseConfigId(2);
        floatingLicenseConfigHistoryList.get(0).setExpirationDate(new Date());
        floatingLicenseConfigHistoryList.get(0).setMaintenanceDate(new Date());
        floatingLicenseConfigHistoryList.get(0).setCreatedDate(new Date());
        floatingLicenseConfigHistoryList.get(0).setModifiedDate(new Date());
        floatingLicenseConfigHistoryList.get(0).setNumberOfLicenses(12);
        floatingLicenseConfigHistoryList.add(0,
                floatingLicenseConfigHistoryService.update(floatingLicenseConfigHistoryList.get(0)));
        assertEquals(2, floatingLicenseConfigHistoryList.get(0).getFloatingLicenseConfigId());
        assertEquals(12, floatingLicenseConfigHistoryList.get(0).getNumberOfLicenses());
    }

    /**
     * Test find all deleted configs pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
    void testFindAllDeletedConfigsPagable() throws LimasException {
        final Page<FloatingLicenseConfigHistory> floatingLicenseConfigHistorys = floatingLicenseConfigHistoryService
                .findAllDeletedConfigsPagable(pageable);
        assertEquals(3, floatingLicenseConfigHistorys.getNumberOfElements());
    }


    /**
     * Test find all floating license config history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
    void testFindAllFloatingLicenseConfigHistory() throws LimasException {
        final List<FloatingLicenseConfigHistory> historys = floatingLicenseConfigHistoryService.findAll();
        assertEquals(3, historys.size());
    }


    /**
     * Test floating license config history find one.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
    void testFloatingLicenseConfigHistoryFindOne() throws LimasException {
        final FloatingLicenseConfigHistory floatingLicenseConfigHistorys = floatingLicenseConfigHistoryService.findOne(1);
        assertEquals(1, floatingLicenseConfigHistorys.getId());
    }


    /**
     * Test floating license config history count.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
    void testFloatingLicenseConfigHistoryCount() throws LimasException {
        final long count = floatingLicenseConfigHistoryService.count();
        assertEquals(3, count);
    }


    /**
     * Test delete floating license config history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    void testDeleteFloatingLicenseConfigHistory() throws LimasException {
        assertFalse(floatingLicenseConfigHistoryService.delete(floatingLicenseConfigHistoryList.get(0)));
    }

    /**
     * Test find deleted configs pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    @Disabled("This test fails for now. Needs to be enabled.")
    void testFindDeletedConfigsPagable() throws LimasException {
        final ReportDeletedConfigDto configDto = new ReportDeletedConfigDto();
        configDto.setGroupName("Test-Group1");
        configDto.setCreatedBy("Test-User1");
        configDto.setDeletedBy("Test-User1");
        configDto.setExpirationDate(new Date());
        final Page<FloatingLicenseConfigHistory> page = floatingLicenseConfigHistoryService.findDeletedConfigsPagable(pageable, configDto);
        assertNotNull(page);
    }

}
