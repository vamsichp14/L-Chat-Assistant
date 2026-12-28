package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.service.api.IhardwareIdService;
import com.kpit.limas.service.exception.LimasException;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class HardwareIdServiceImpl.
 */
@Service
public class HardwareIdServiceImpl implements IhardwareIdService {

    /** The hardware id repository. */
    @Autowired
    IhardwareIdRepository hardwareIdRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<HardwareId> findAll() {
        return hardwareIdRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the hardware id
     */
    @Override
    public HardwareId findOne(final long id) {
        Optional<HardwareId> value = hardwareIdRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return hardwareIdRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the hardware id
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public HardwareId save(final HardwareId e) throws LimasException {
        return hardwareIdRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(final HardwareId e) throws LimasException {
        try {
            hardwareIdRepository.delete(e);
            return true;
        } catch (Exception e2) {
            throw new LimasException(
                    "Limas lincence Exception :Exception while deleting the hardwareId  {} " + e.getHardwareId(), e2);

        }
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the hardware id
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public HardwareId update(HardwareId e) throws LimasException {
        Optional<HardwareId> value = hardwareIdRepository.findById(e.getId());
        HardwareId hardwareId = value.orElseThrow();
        hardwareId.setDetails(e.getDetails());
        hardwareId.setHardwareId(e.getHardwareId());
        hardwareId.setLicenses(e.getLicenses());
        hardwareId.setUser(e.getUser());
        return hardwareIdRepository.save(e);
    }

    /**
     * Find search hardware ids list.
     *
     * @param searchHardwareIdString the search hardware id string
     * @return the sets the
     */
    @Override
    public Set<HardwareId> findSearchHardwareIdsList(final String searchHardwareIdString) {
        if (!searchHardwareIdString.isEmpty()) {
            return hardwareIdRepository.searchHardwareIdStringByContains(searchHardwareIdString);
        } else {
            return Collections.emptySet();
        }
    }

}
