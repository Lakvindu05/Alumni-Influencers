const express = require('express');
const router = express.Router();
const { requireApiKey } = require('../middleware/apiKeyAuth');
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
  exportAlumniCSV
} = require('../controllers/analytics');

router.use(requireApiKey);

router.get('/overview', getOverview);
router.get('/alumni/export', exportAlumniCSV);
router.get('/alumni', getAlumni);
router.get('/skills-gap', getSkillsGap);
router.get('/employment-by-sector', getEmploymentBySector);
router.get('/job-titles', getJobTitles);
router.get('/top-employers', getTopEmployers);
router.get('/programmes', getProgrammes);
router.get('/graduation-trends', getGraduationTrends);
router.get('/programme-distribution', getProgrammeDistribution);

module.exports = router;
