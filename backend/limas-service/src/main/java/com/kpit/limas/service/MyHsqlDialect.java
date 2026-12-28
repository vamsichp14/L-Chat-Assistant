package com.kpit.limas.service;

import java.sql.Types;
import org.hibernate.dialect.HSQLDialect;

/**
 * The Class MyHsqlDialect.
 */
public class MyHsqlDialect extends HSQLDialect {

    /**
     * Instantiates a new my hsql dialect.
     */
    public MyHsqlDialect() {
        super();
    }

    @Override
    public String columnType(int sqlTypeCode) {
        if (sqlTypeCode == Types.BLOB) {
            return "text";
        } else {
            return super.columnType(sqlTypeCode);
        }
    }
}
