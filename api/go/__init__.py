import os

import azure.functions as func
from azure.core.exceptions import ResourceNotFoundError
from azure.data.tables import TableServiceClient


def main(req: func.HttpRequest) -> func.HttpResponse:
    code = req.route_params.get("code", "")

    table = (
        TableServiceClient.from_connection_string(os.environ["STORAGE_CONNECTION_STRING"])
        .get_table_client("urls")
    )

    try:
        entity = table.get_entity("url", code)
        return func.HttpResponse(
            status_code=302,
            headers={"Location": entity["original_url"]},
        )
    except ResourceNotFoundError:
        return func.HttpResponse("Link not found", status_code=404)
