const express = require('express');
const router = express.Router();
const { requireApiKey, requireRole } = require('../middleware/apiKeyAuth');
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
  getBidStats
} = require('../controllers/analytics');

router.use(requireApiKey);

const alumni    = requireRole('read:alumni');
const analytics = requireRole('read:analytics');
const bids      = requireRole('read:bids');

router.get('/overview', analytics, getOverview);
router.get('/skills-gap', analytics, getSkillsGap);
router.get('/employment-by-sector', analytics, getEmploymentBySector);
router.get('/job-titles', analytics, getJobTitles);
router.get('/top-employers', analytics, getTopEmployers);
router.get('/graduation-trends', analytics, getGraduationTrends);
router.get('/programme-distribution', analytics, getProgrammeDistribution);

router.get('/alumni/export', alumni, exportAlumniCSV);
router.get('/alumni', alumni, getAlumni);
router.get('/programmes', alumni, getProgrammes);
router.get('/bids', analytics, getBidStats);

module.exports = router;
