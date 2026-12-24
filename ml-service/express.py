"""A small layer over FastAPI, so routes and controllers read like the ones in the Node server."""

from types import SimpleNamespace

from fastapi import APIRouter, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse
from starlette.datastructures import UploadFile as FormFile


class HttpError(Exception):
    """Raise this anywhere in a controller to answer with a status and a message."""

    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


class Response:
    """`res.json(data)` or `res.status(201).json(data)`."""

    def __init__(self):
        self.status_code = 200
        self.data = None

    def status(self, code):
        self.status_code = code
        return self

    def json(self, data):
        self.data = data


class Router(APIRouter):
    """`router.post("/match", match_resume)`, where the controller takes `req` and `res`."""

    def get(self, path, controller):
        self.add_api_route(path, to_endpoint(controller), methods=["GET"])

    def post(self, path, controller):
        self.add_api_route(path, to_endpoint(controller), methods=["POST"])


async def read_request(request):
    """The form as `req.body`, and an uploaded file as `req.file`, like multer does."""
    body, file = {}, None
    async with request.form() as form:
        for name, value in form.items():
            if isinstance(value, FormFile):
                file = SimpleNamespace(originalname=value.filename, buffer=await value.read())
            else:
                body[name] = value
    return SimpleNamespace(body=body, file=file)


def to_endpoint(controller):
    async def endpoint(request: Request):
        req, res = await read_request(request), Response()
        # Scoring is slow, so it runs on its own thread and other requests do not wait for it.
        await run_in_threadpool(controller, req, res)
        return JSONResponse(res.data, status_code=res.status_code)

    return endpoint


async def handle_error(request, error):
    return JSONResponse({"detail": error.message}, status_code=error.status)
