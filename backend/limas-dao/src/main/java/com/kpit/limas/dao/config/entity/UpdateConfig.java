package com.kpit.limas.dao.config.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * The Class UpdateConfig.
 */
@Entity
public class UpdateConfig {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The directory. */
    String directory;

    /** The data sub directory. */
    String dataSubDirectory;

    /** The application sub directory. */
    String applicationSubDirectory;

    /** The is squirrel update server. */
    private boolean isSquirrelUpdateServer;

    /** The repository type. */
    private String repositoryType;

    /**
     * Instantiates a new update config.
     */
    public UpdateConfig() {
    }

    /**
     * Instantiates a new update config.
     *
     * @param finalDirectory the final directory
     * @param finalDataSubDirectory the final data sub directory
     * @param finalApplicationSubDirectory the final application sub directory
     * @param isSquirrelUpdateServer the is squirrel update server
     * @param repositoryType the repository type
     */
    public UpdateConfig(final String finalDirectory, final String finalDataSubDirectory,
            final String finalApplicationSubDirectory, final boolean isSquirrelUpdateServer,
            final String repositoryType) {
        this.directory = finalDirectory;
        this.dataSubDirectory = finalDataSubDirectory;
        this.applicationSubDirectory = finalApplicationSubDirectory;
        this.isSquirrelUpdateServer = isSquirrelUpdateServer;
        this.repositoryType = repositoryType;
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Gets the directory.
     *
     * @return the directory
     */
    public String getDirectory() {
        return directory;
    }

    /**
     * Sets the directory.
     *
     * @param directory the new directory
     */
    public void setDirectory(final String directory) {
        this.directory = directory;
    }

    /**
     * Gets the data sub directory.
     *
     * @return the data sub directory
     */
    public String getDataSubDirectory() {
        return dataSubDirectory;
    }

    /**
     * Sets the data sub directory.
     *
     * @param dataSubDirectory the new data sub directory
     */
    public void setDataSubDirectory(final String dataSubDirectory) {
        this.dataSubDirectory = dataSubDirectory;
    }

    /**
     * Gets the application sub directory.
     *
     * @return the application sub directory
     */
    public String getApplicationSubDirectory() {
        return applicationSubDirectory;
    }

    /**
     * Sets the application sub directory.
     *
     * @param applicationSubDirectory the new application sub directory
     */
    public void setApplicationSubDirectory(final String applicationSubDirectory) {
        this.applicationSubDirectory = applicationSubDirectory;
    }

    /**
     * Checks if is squirrel update server.
     *
     * @return true, if is squirrel update server
     */
    public boolean isSquirrelUpdateServer() {
        return isSquirrelUpdateServer;
    }

    /**
     * Sets the squirrel update server.
     *
     * @param isSquirrelUpdateServer the new squirrel update server
     */
    public void setSquirrelUpdateServer(final boolean isSquirrelUpdateServer) {
        this.isSquirrelUpdateServer = isSquirrelUpdateServer;
    }

    /**
     * Gets the repository type.
     *
     * @return the repository type
     */
    public String getRepositoryType() {
        return repositoryType;
    }

    /**
     * Sets the repository type.
     *
     * @param repositoryType the new repository type
     */
    public void setRepositoryType(final String repositoryType) {
        this.repositoryType = repositoryType;
    }


 
}