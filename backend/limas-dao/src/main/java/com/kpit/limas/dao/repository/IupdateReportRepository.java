package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.UpdateReport;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IUpdateReportRepository.
 */
public interface IupdateReportRepository extends JpaRepository<UpdateReport, Long> {

    /**
     * Find by user id.
     *
     * @param userId the user id
     * @return the list
     */
    List<UpdateReport> findByUserId(long userId);

}
