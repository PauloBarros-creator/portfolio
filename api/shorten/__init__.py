import json
import os
import random
import string

import azure.functions as func
from azure.core.exceptions import ResourceExistsError
from azure.data.tables import TableServiceClient


def _table_client():
    return TableServiceClient.from_connection_string(
        os.environ["STORAGE_CONNECTION_STRING"]
    ).get_table_client("urls")


def _check_auth(req: func.HttpRequest) -> bool:
    admin_key = os.environ.get("ADMIN_KEY", "")
    return not admin_key or req.headers.get("X-Admin-Key") == admin_key


def _random_code(length: int = 6) -> str:
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))


def main(req: func.HttpRequest) -> func.HttpResponse:
    headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
    }

    if req.method == "OPTIONS":
        return func.HttpResponse("", status_code=204, headers={
            **headers,
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
        })

    if not _check_auth(req):
        return func.HttpResponse(
            json.dumps({"error": "Unauthorized"}), status_code=401, headers=headers
        )

    try:
        body = req.get_json()
    except ValueError:
        return func.HttpResponse(
            json.dumps({"error": "Invalid JSON"}), status_code=400, headers=headers
        )

    url = body.get("url", "").strip()
    code = body.get("code", "").strip() or _random_code()

    if not url:
        return func.HttpResponse(
            json.dumps({"error": "url is required"}), status_code=400, headers=headers
        )

    if not url.startswith(("http://", "https://")):
        return func.HttpResponse(
            json.dumps({"error": "url must start with http:// or https://"}),
            status_code=400,
            headers=headers,
        )

    table = _table_client()
    try:
        table.create_entity({
            "PartitionKey": "url",
            "RowKey": code,
            "original_url": url,
        })
    except ResourceExistsError:
        return func.HttpResponse(
            json.dumps({"error": f"Code '{code}' already exists"}),
            status_code=409,
            headers=headers,
        )

    return func.HttpResponse(
        json.dumps({"code": code, "url": url}), status_code=201, headers=headers
    )
