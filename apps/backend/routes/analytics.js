const express = require('express');
const router = express.Router();
const { requireApiKey, requireRole } = require('../middleware/apiKeyAuth');
const validate = require('../middleware/validate');
const { alumniFilters, topListParams } = require('../validators/analytics');
const {
  getOverview,
  getAlumni,
  getSkillsGap,
  getEmploymentBySector,
  getJobTitles,
  getTopEmployers,
  getProgrammes,
  getGraduationTrends,
  getProgrammeDistribution,
  exportAlumniCSV,
  getBidStats,
  getSectorsByProgramme,
  getRegistrationTrends
} = require('../controllers/analytics');

router.use(requireApiKey);

const alumni    = requireRole('read:alumni');
const analytics = requireRole('read:analytics');

router.get('/overview',              analytics,                          getOverview);
router.get('/skills-gap',            analytics,                          getSkillsGap);
router.get('/employment-by-sector',  analytics,                          getEmploymentBySector);
router.get('/job-titles',            analytics, topListParams, validate, getJobTitles);
router.get('/top-employers',         analytics, topListParams, validate, getTopEmployers);
router.get('/graduation-trends',     analytics,                          getGraduationTrends);
router.get('/programme-distribution', analytics,                         getProgrammeDistribution);
router.get('/bids',                  analytics,                          getBidStats);
router.get('/sectors-by-programme',  analytics,                          getSectorsByProgramme);
router.get('/registration-trends',   analytics,                          getRegistrationTrends);

router.get('/alumni/export', alumni, alumniFilters, validate, exportAlumniCSV);
router.get('/alumni',        alumni, alumniFilters, validate, getAlumni);
router.get('/programmes',    alumni,                          getProgrammes);

module.exports = router;
