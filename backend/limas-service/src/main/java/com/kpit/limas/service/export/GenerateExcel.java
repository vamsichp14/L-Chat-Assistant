package com.kpit.limas.service.export;

import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.OutputStream;
import java.lang.reflect.Field;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.VerticalAlignment;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class GenerateExcel.
 */
@SuppressFBWarnings("CFS_CONFUSING_FUNCTION_SEMANTICS")
@SuppressWarnings("PMD.AvoidReassigningParameters")
public class GenerateExcel {

    /**
     * Instantiates a new generate excel.
     */
    private GenerateExcel() {
        // empty private constructor to hide the implicit public one
    }

    /** The Constant logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(GenerateExcel.class);

    /** The Constant INVALID_REQUEST_MESSAGE. */
    private static final String INVALID_REQUEST_MESSAGE = "Workbook Creation Failed!!!: %s";

    /** The Constant REPORTS_EXCEL_FILE_NAME. */
    private static final String REPORTS_EXCEL_FILE_NAME = "limas-reports.xlsx";

    /** The style head. */
    private static CellStyle styleHead;

    /** The style row. */
    private static CellStyle styleRow;

    /**
     * Export data.
     *
     * @param <T>           the generic type
     * @param header        the header
     * @param data          the data
     * @param workbook      the workbook
     * @param sheet         the sheet
     * @param excludedProps the excluded props
     * @return the XSSF workbook
     * @throws LimasException the limas exception
     */
    public static <T> XSSFWorkbook exportData(final Iterable<String> header, final List<T> data, final XSSFWorkbook workbook, Sheet sheet,
        List<String> excludedProps) throws LimasException {
        try {
            final XSSFWorkbook updatedWorkbook = applySheetStyle(workbook);

            var rowCount = 0;
            var columnCount = 0;
            var sheetNumber = 1;
            var maxRowsPerSheet = 100;
            var row = sheet.createRow(rowCount++);

            final Class<? extends Object> classz = data.get(0).getClass();
            final List<String> fieldNames = getFieldNamesForClass(classz);

            var currentSheet = addHeadersToSheet(sheet, header, row, columnCount);

            for (T entity : data) {
                columnCount = 0;
                if (rowCount == maxRowsPerSheet) {
                    rowCount = 0;
                    // Create new sheet to the workbook.
                    currentSheet = updatedWorkbook.createSheet("Sheet" + sheetNumber++);
                    row = currentSheet.createRow(rowCount++);
                    currentSheet = addHeadersToSheet(currentSheet, header, row, columnCount);
                    columnCount = 0;
                }
                row = currentSheet.createRow(rowCount++);
                for (String fieldName : header) {
                    if (fieldNames.contains(fieldName) && !fieldName.equals(excludedProps.get(0))
                        && !fieldName.equals(excludedProps.get(1))) {
                        addDataRow(currentSheet, entity, classz, columnCount, fieldName, row);
                        columnCount++;
                    }
                }
            }
            return updatedWorkbook;
        } catch (final LimasException e) {
            throw new LimasException(String.format(INVALID_REQUEST_MESSAGE, e.getMessage()), e);
        }
    }

    /**
     * Adds the data row.
     *
     * @param <T> the generic type
     * @param currentSheet the current sheet
     * @param entity the entity
     * @param classz the classz
     * @param columnCount the field names
     * @param excludedProps the excluded props
     * @param fieldName the header
     * @param row the row
     * @param columnCount the column count
     * @throws LimasException the limas exception
     */
    @SuppressFBWarnings(value = "ITC_INHERITANCE_TYPE_CHECKING", justification = "Type checking is necessary here due to legacy design constraints")
    private static <T> void addDataRow(Sheet currentSheet, T entity, Class<? extends Object> classz, int columnCount, String fieldName,
        Row row) throws LimasException {
        // iterating all fieldname except boolean - get call
        try {
            var cell = row.createCell(columnCount);
            currentSheet.autoSizeColumn(columnCount);
            cell.setCellStyle(styleRow);
            var method = getValue(classz, fieldName);
            Object value;
            value = method.invoke(entity);
            if (value instanceof String) {
                cell.setCellValue((String) value);
            } else if (value instanceof Date) {
                cell.setCellValue(((Date) value).toString());
            }
        } catch (IllegalAccessException | InvocationTargetException e) {
            throw new LimasException(String.format(INVALID_REQUEST_MESSAGE, e.getMessage()), e);
        }
    }

    /**
     * Adds the headers to sheet.
     *
     * @param sheet       the sheet
     * @param header      the header
     * @param row         the row
     * @param columnCount the column count
     * @return the sheet
     */
    private static Sheet addHeadersToSheet(Sheet sheet, Iterable<String> header, Row row, int columnCount) {
        // adding headers
        Sheet modifiedSheet = sheet;
        for (final var heading : header) {
            Cell cell = row.createCell(columnCount);
            columnCount = columnCount + 1;
            modifiedSheet.autoSizeColumn(columnCount);
            cell.setCellStyle(styleHead);
            cell.setCellValue(heading);
        }
        return modifiedSheet;
    }

    /**
     * Gets the value.
     *
     * @param classz    the classz
     * @param fieldName the field name
     * @return the value
     * @throws LimasException the limas exception
     */
    private static Method getValue(Class<? extends Object> classz, String fieldName) throws LimasException {
        Method method = null;
        try {
            method = classz.getMethod("get" + capitalize(fieldName));
            return method;
        } catch (Exception nme) {
            throw new LimasException(String.format("NoSuchMethodException!! :%s", nme.getMessage()), nme);
        }

    }

    /**
     * Gets the field names for class.
     *
     * @param clazz the clazz
     * @return the field names for class
     */
    // retrieve field names from a POJO class
    private static List<String> getFieldNamesForClass(final Class<?> clazz) {
        try {
            List<String> fieldNames = getFields(clazz, new ArrayList<>());
            if (clazz.getSuperclass() != null) {
                getFields(clazz.getSuperclass(), fieldNames);
            }
            return fieldNames;
        } catch (Exception e) {
            LOGGER.error("Error getting field names", e);
            return Collections.emptyList();
        }

    }

    /**
     * Gets the fields.
     *
     * @param clazz the clazz
     * @param fieldNames the field names
     * @return the fields
     */
    private static List<String> getFields(final Class<?> clazz, final List<String> fieldNames) {
        final Field[] fields = clazz.getDeclaredFields();
        for (Field field : fields) {
            fieldNames.add(field.getName());
        }
        return fieldNames;
    }

    // capitalize the first letter of the field name for retrieving value of the
    /**
     * Capitalize.
     *
     * @param fieldName the field name
     * @return the string
     */
    // field later
    private static String capitalize(final String fieldName) {
        if (fieldName.length() == 0) {
            return fieldName;
        }
        return fieldName.substring(0, 1).toUpperCase(Locale.ROOT) + fieldName.substring(1);
    }

    /**
     * Apply sheet style.
     *
     * @param workbook the workbook
     * @return the XSSF workbook
     */
    // style head and row cells
    private static XSSFWorkbook applySheetStyle(final XSSFWorkbook workbook) {

        styleHead = workbook.createCellStyle();
        final Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(Font.COLOR_NORMAL);
        font.setFontHeightInPoints((short) 13);
        styleHead.setFont(font);
        styleHead.setAlignment(HorizontalAlignment.CENTER);
        styleHead.setFillForegroundColor(Font.COLOR_NORMAL);
        styleHead.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        styleHead.setBorderLeft(BorderStyle.HAIR);

        styleHead.setBorderRight(BorderStyle.HAIR);
        styleHead.setBorderBottom((BorderStyle.HAIR));
        styleHead.setBorderTop((BorderStyle.HAIR));
        styleHead.setVerticalAlignment(VerticalAlignment.CENTER);
        styleRow = workbook.createCellStyle();
        final Font font1 = workbook.createFont();
        font1.setBold(true);
        font1.setColor(Font.COLOR_NORMAL);
        font1.setFontHeightInPoints((short) 10);
        styleRow.setFont(font1);
        styleRow.setAlignment(HorizontalAlignment.CENTER);
        styleRow.setBorderLeft(BorderStyle.HAIR);
        styleRow.setBorderRight(BorderStyle.HAIR);
        styleRow.setBorderBottom(BorderStyle.HAIR);
        styleRow.setBorderTop(BorderStyle.HAIR);
        styleRow.setVerticalAlignment(VerticalAlignment.CENTER);
        return workbook;
    }

    /**
     * Send filein response output stream.
     *
     * @param response the response
     * @param workbook the workbook
     * @throws IOException Signals that an I/O exception has occurred.
     */
    // save to excel and download function
    public static void sendFileinResponseOutputStream(final HttpServletResponse response, final Workbook workbook) throws IOException {
        try (OutputStream outStream = response.getOutputStream()) {

            response.setContentType("application/vnd.ms-excel");
            response.setHeader("Content-Disposition", "attachment; filename=" + REPORTS_EXCEL_FILE_NAME);

            workbook.write(outStream);
            outStream.flush();

        } catch (final IOException e) {
            LOGGER.error(INVALID_REQUEST_MESSAGE, e);
        }
    }

}
