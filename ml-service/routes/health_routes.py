from controllers.health_controller import get_health
from express import Router

router = Router()

router.get("", get_health)
