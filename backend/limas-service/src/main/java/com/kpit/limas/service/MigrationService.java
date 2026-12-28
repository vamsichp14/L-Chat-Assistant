package com.kpit.limas.service;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.repository.IfeatureRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * MigrationService Class.
 *
 */
@Service
public class MigrationService {

    @Autowired
    IfeatureRepository featureRepo;
    
    /**
     * saveFeature method.
     *
     */
    public void saveFeature(List<Feature> flist) {
        for (Feature single : flist) {
            Feature fobject = new Feature();
            fobject.setIsCustomerConfig(true);
            fobject.setName(single.getName());
            fobject.setStringId(single.getStringId());
            Optional<Feature> existParent = featureRepo.findById(single.getParent().getId());
            fobject.setParent(existParent.isPresent() ? existParent.get() : null);
            featureRepo.save(fobject);

        }
    }
}
