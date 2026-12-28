package com.kpit.limas.service.api;

import com.kpit.limas.service.exception.LimasException;
import java.util.List;

/**
 * The Interface IGenericService.
 *
 * @param <E> the element type
 * @param <K> the key type
 */
public interface IgenericService<E, K> {

    /**
     * Find all.
     *
     * @return the list
     */
    public List<E> findAll();

    /**
     * Find one.
     *
     * @param id the id
     * @return the e
     */
    public E findOne(long id);

    /**
     * Count.
     *
     * @return the long
     */
    public long count();

    /**
     * Save.
     *
     * @param e the e
     * @return the e
     * @throws LimasException the limas exception
     */
    public E save(E e) throws LimasException;

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    public boolean delete(E e) throws LimasException;

    /**
     * Update.
     *
     * @param e the e
     * @return the e
     * @throws LimasException the limas exception
     */
    public E update(E e) throws LimasException;

    /**
     * Find by id.
     *
     * @param k the k
     * @return the e
     * @throws LimasException the limas exception
     */
    public default E methodToRemoveCodeViolation(K k) throws LimasException {
        return findOne((long) k);
    }
    
    public default void cleanpAuthorization() {
        //code here
    }

}
