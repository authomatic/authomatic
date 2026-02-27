from setuptools import find_packages
from setuptools import setup

oid_reqs = [
    "python-openid ; python_version<'3'",
    "python3-openid ; python_version>='3'",
]

setup(
    packages=find_packages(),
    package_data={"": ["*.txt", "*.rst"]},
    extras_require={
        "openid":[
            "python-openid; python_version<'3'",
            "python3-openid; python_version>='3'",
        ],
    },
        
)
