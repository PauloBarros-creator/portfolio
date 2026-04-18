import json
import os

import azure.functions as func
from azure.core.exceptions import ResourceNotFoundError
from azure.data.tables import TableServiceClient


def _table_client():
    return TableServiceClient.from_connection_string(
        os.environ["STORAGE_CONNECTION_STRING"]
    ).get_table_client("urls")


def _check_auth(req: func.HttpRequest) -> bool:
    admin_key = os.environ.get("ADMIN_KEY", "")
    return not admin_key or req.headers.get("X-Admin-Key") == admin_key


def main(req: func.HttpRequest) -> func.HttpResponse:
    headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
    }

    if req.method == "OPTIONS":
        return func.HttpResponse("", status_code=204, headers={
            **headers,
            "Access-Control-Allow-Methods": "GET, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
        })

    if not _check_auth(req):
        return func.HttpResponse(
            json.dumps({"error": "Unauthorized"}), status_code=401, headers=headers
        )

    table = _table_client()

    if req.method == "GET":
        entities = list(table.query_entities("PartitionKey eq 'url'"))
        links = [
            {"code": e["RowKey"], "url": e["original_url"]}
            for e in sorted(entities, key=lambda e: e.get("Timestamp", ""), reverse=True)
        ]
        return func.HttpResponse(json.dumps(links), status_code=200, headers=headers)

    if req.method == "DELETE":
        code = req.route_params.get("code", "")
        if not code:
            return func.HttpResponse(
                json.dumps({"error": "code is required"}), status_code=400, headers=headers
            )
        try:
            table.delete_entity("url", code)
            return func.HttpResponse(
                json.dumps({"deleted": code}), status_code=200, headers=headers
            )
        except ResourceNotFoundError:
            return func.HttpResponse(
                json.dumps({"error": "Link not found"}), status_code=404, headers=headers
            )

    return func.HttpResponse("Method not allowed", status_code=405)
