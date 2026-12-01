import {onCall, HttpsError} from "firebase-functions/v2/https";
import {BetaAnalyticsDataClient} from "@google-analytics/data";

const analyticsDataClient = new BetaAnalyticsDataClient();
const GA_PROPERTY = "properties/533021742";

/**
 * Formats a GA4 YYYYMMDD date string as DD.MM.
 * @param {string} rawDate Raw GA4 date string.
 * @return {string} Formatted date label.
 */
function formatGaDate(rawDate: string): string {
  if (rawDate.length !== 8) return rawDate;
  const month = rawDate.slice(4, 6);
  const day = rawDate.slice(6, 8);
  return `${day}.${month}`;
}

export const getAnalytics = onCall(
  {
    region: "europe-west1",
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Authentication required");
    }

    try {
      const [
        [last1Day],
        [last7Days],
        [last30Days],
        [allTime],
        [dailyReport],
        [countriesReport],
        [pagesReport],
        [sourcesReport],
        [devicesReport],
      ] = await Promise.all([
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "1daysAgo", endDate: "today"}],
          metrics: [{name: "activeUsers"}],
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "7daysAgo", endDate: "today"}],
          metrics: [{name: "activeUsers"}],
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "30daysAgo", endDate: "today"}],
          metrics: [
            {name: "activeUsers"},
            {name: "screenPageViews"},
            {name: "userEngagementDuration"},
            {name: "engagedSessions"},
          ],
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "2020-01-01", endDate: "today"}],
          metrics: [{name: "totalUsers"}, {name: "screenPageViews"}],
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "30daysAgo", endDate: "today"}],
          dimensions: [{name: "date"}],
          metrics: [{name: "activeUsers"}, {name: "screenPageViews"}],
          orderBys: [{dimension: {dimensionName: "date"}}],
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "30daysAgo", endDate: "today"}],
          dimensions: [{name: "country"}],
          metrics: [{name: "activeUsers"}],
          orderBys: [{metric: {metricName: "activeUsers"}, desc: true}],
          limit: 6,
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "30daysAgo", endDate: "today"}],
          dimensions: [{name: "pageTitle"}, {name: "pagePath"}],
          metrics: [{name: "screenPageViews"}],
          orderBys: [{metric: {metricName: "screenPageViews"}, desc: true}],
          limit: 8,
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "30daysAgo", endDate: "today"}],
          dimensions: [{name: "sessionSource"}, {name: "sessionMedium"}],
          metrics: [{name: "activeUsers"}],
          orderBys: [{metric: {metricName: "activeUsers"}, desc: true}],
          limit: 6,
        }),
        analyticsDataClient.runReport({
          property: GA_PROPERTY,
          dateRanges: [{startDate: "30daysAgo", endDate: "today"}],
          dimensions: [{name: "deviceCategory"}],
          metrics: [{name: "activeUsers"}],
          orderBys: [{metric: {metricName: "activeUsers"}, desc: true}],
        }),
      ]);

      let activeNow = 0;
      try {
        const [realtime] = await analyticsDataClient.runRealtimeReport({
          property: GA_PROPERTY,
          metrics: [{name: "activeUsers"}],
        });
        activeNow = Number(realtime.rows?.[0]?.metricValues?.[0]?.value || 0);
      } catch (rtErr) {
        console.warn("REALTIME REPORT SKIPPED:", rtErr);
      }

      const last30Metrics = last30Days.rows?.[0]?.metricValues;
      const allTimeMetrics = allTime.rows?.[0]?.metricValues;

      const users30Days = Number(last30Metrics?.[0]?.value || 0);
      const pageViews30Days = Number(last30Metrics?.[1]?.value || 0);
      const totalEngagementSec = Number(last30Metrics?.[2]?.value || 0);
      const engagedSessions = Number(last30Metrics?.[3]?.value || 0);

      const avgEngagementSeconds = users30Days > 0 ?
        Math.round(totalEngagementSec / users30Days) :
        0;
      const engagedSessionsPerUser = users30Days > 0 ?
        Number((engagedSessions / users30Days).toFixed(2)) :
        0;

      const dailyVisitors = (dailyReport.rows || []).map((row) => ({
        date: formatGaDate(row.dimensionValues?.[0]?.value || ""),
        users: Number(row.metricValues?.[0]?.value || 0),
        views: Number(row.metricValues?.[1]?.value || 0),
      }));

      const topCountries = (countriesReport.rows || []).map((row) => ({
        name: row.dimensionValues?.[0]?.value || "Unknown",
        users: Number(row.metricValues?.[0]?.value || 0),
      }));

      const topPages = (pagesReport.rows || []).map((row) => ({
        name: row.dimensionValues?.[0]?.value || "(not set)",
        path: row.dimensionValues?.[1]?.value || "/",
        views: Number(row.metricValues?.[0]?.value || 0),
      }));

      const trafficSources = (sourcesReport.rows || []).map((row) => {
        const src = row.dimensionValues?.[0]?.value || "(direct)";
        const med = row.dimensionValues?.[1]?.value || "(none)";
        return {
          name: `${src} / ${med}`,
          users: Number(row.metricValues?.[0]?.value || 0),
        };
      });

      const devices = (devicesReport.rows || []).map((row) => ({
        name: row.dimensionValues?.[0]?.value || "unknown",
        users: Number(row.metricValues?.[0]?.value || 0),
      }));

      return {
        activeNow,
        users1Day: Number(last1Day.rows?.[0]?.metricValues?.[0]?.value || 0),
        users7Days: Number(last7Days.rows?.[0]?.metricValues?.[0]?.value || 0),
        users30Days,
        pageViews30Days,
        totalUsers: Number(allTimeMetrics?.[0]?.value || 0),
        totalPageViews: Number(allTimeMetrics?.[1]?.value || 0),
        avgEngagementSeconds,
        engagedSessionsPerUser,
        dailyVisitors,
        topCountries,
        topPages,
        trafficSources,
        devices,
      };
    } catch (error: unknown) {
      console.error("ANALYTICS ERROR:", error);
      const code = (error as {code?: number})?.code;
      if (code === 7) {
        throw new HttpsError(
          "permission-denied",
          `GA4 permission denied for ${GA_PROPERTY}. Add the Cloud Function ` +
          "service account as Viewer in Google Analytics Property Access."
        );
      }
      throw new HttpsError("internal", "Analytics failed");
    }
  }
);
