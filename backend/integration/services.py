import requests
from django.conf import settings


class AssetService:
    BASE_URL = settings.PATRICK_API_BASE_URL

    @staticmethod
    def get_assets():
        response = requests.get(
            f'{AssetService.BASE_URL}/assets/',
            timeout=10,
        )
        response.raise_for_status()
        return response.json()

    @staticmethod
    def get_asset(asset_id):
        response = requests.get(
            f'{AssetService.BASE_URL}/assets/{asset_id}/',
            timeout=10,
        )
        response.raise_for_status()
        return response.json()


class DepreciationService:
    BASE_URL = settings.PATRICK_API_BASE_URL

    @staticmethod
    def get_depreciation(year):
        response = requests.get(
            f'{DepreciationService.BASE_URL}/depreciation/',
            params={'year': year},
            timeout=10,
        )
        response.raise_for_status()
        return response.json()
