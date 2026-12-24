from controllers.resume_controller import match_resume, read_resume
from express import Router

router = Router()

router.post("/match", match_resume)
router.post("/resume", read_resume)
