import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export function toThaiTime(utcString, format = "YYYY-MM-DD HH:mm:ss") {
    if (!utcString) return "-";
    return dayjs.utc(utcString).tz("Asia/Bangkok").format(format);
}

export function toTime(utcString, format = "YYYY-MM-DD HH:mm:ss") {
    if (!utcString) return "-";
    return dayjs.utc(utcString).format("HH:mm");
}