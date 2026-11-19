import accounts.models
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0008_user_phone_ten_digit"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="profile_image",
            field=models.ImageField(
                blank=True,
                upload_to=accounts.models.volunteer_profile_upload_path,
                validators=[accounts.models.validate_profile_image],
            ),
        ),
    ]
