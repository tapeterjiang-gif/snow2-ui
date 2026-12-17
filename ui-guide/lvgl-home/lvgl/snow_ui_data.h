#pragma once
#include <stdbool.h>
#include <stdint.h>

/* Physical quantity multiplied by 1000. Example: 0.036 mg/m3 -> 36. */
typedef int32_t snow_quantity_t;
typedef enum {
 SNOW_METRIC_TEMPERATURE, SNOW_METRIC_HUMIDITY, SNOW_METRIC_CO2,
 SNOW_METRIC_PM25, SNOW_METRIC_PM10, SNOW_METRIC_HCHO, SNOW_METRIC_NOISE,
 SNOW_METRIC_O3, SNOW_METRIC_NO2, SNOW_METRIC_SO2, SNOW_METRIC_CO,
 SNOW_METRIC_UV, SNOW_METRIC_AQI, SNOW_METRIC_ETVOC
} snow_metric_id_t;
typedef enum { SNOW_SCOPE_INDOOR, SNOW_SCOPE_OUTDOOR } snow_scope_t;
typedef struct {
 snow_metric_id_t metric;
 snow_quantity_t value;
 bool valid;
 uint8_t display_decimals;
 const char *unit;           /* UTF-8, lifetime managed by the application */
 const char *grade_name;     /* UTF-8, not inferred by the drawing layer */
 uint32_t grade_rgb;         /* 0xRRGGBB */
 int64_t updated_at_utc_s;
} snow_reading_t;
typedef struct {
 int64_t start_utc_s;
 snow_quantity_t mean, minimum, maximum;
 bool valid;
 uint16_t weather_code;     /* Normalized by the weather adapter */
} snow_bucket_t;
typedef struct {
 snow_scope_t scope;
 snow_metric_id_t metric;
 uint8_t period;            /* 24 hours, 30 indoor days, or 7 outdoor days */
 int8_t selected_index;     /* -1 = whole period */
 uint8_t count;
 snow_bucket_t buckets[30];
} snow_detail_model_t;
