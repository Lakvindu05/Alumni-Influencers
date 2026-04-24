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
  getProgrammes
} = require('../controllers/analytics');

router.use(requireApiKey);

router.get('/overview', getOverview);
router.get('/alumni', getAlumni);
router.get('/skills-gap', getSkillsGap);
router.get('/employment-by-sector', getEmploymentBySector);
router.get('/job-titles', getJobTitles);
router.get('/top-employers', getTopEmployers);
router.get('/programmes', getProgrammes);

module.exports = router;
