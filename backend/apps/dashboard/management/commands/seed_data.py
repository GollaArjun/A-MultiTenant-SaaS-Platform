"""
Management command to populate the database with demo data.
Usage: python manage.py seed_data
"""
import random
from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.organizations.models import Organization, OrganizationMembership
from apps.properties.models import Property, Unit
from apps.tenants.models import TenantProfile
from apps.leases.models import Lease
from apps.payments.models import Payment
from apps.maintenance.models import MaintenanceTicket
from apps.notifications.models import Notification


class Command(BaseCommand):
    help = 'Populate database with realistic demo data'

    def handle(self, *args, **options):
        self.stdout.write('🌱 Seeding database with demo data...\n')

        # ── Admin user (reuse if exists) ──────────────
        admin, _ = User.objects.get_or_create(
            email='admin@propmanager.com',
            defaults={'first_name': 'Admin', 'last_name': 'User', 'is_staff': True, 'is_superuser': True},
        )
        if not admin.has_usable_password():
            admin.set_password('admin123')
            admin.save()

        # ── Organization ──────────────────────────────
        org, _ = Organization.objects.get_or_create(
            name='Skyline Property Group',
            defaults={
                'email': 'info@skylineproperties.com',
                'phone': '(555) 100-2000',
                'address': '100 Main Street',
                'city': 'San Francisco',
                'state': 'CA',
                'zip_code': '94105',
                'website': 'https://skylineproperties.com',
            }
        )
        OrganizationMembership.objects.get_or_create(
            user=admin, organization=org, defaults={'role': 'owner'}
        )
        self.stdout.write(f'  ✅ Organization: {org.name}')

        # ── Manager user ──────────────────────────────
        manager, _ = User.objects.get_or_create(
            email='manager@propmanager.com',
            defaults={'first_name': 'Sarah', 'last_name': 'Johnson', 'phone': '(555) 200-3000'},
        )
        if not manager.has_usable_password():
            manager.set_password('manager123')
            manager.save()
        OrganizationMembership.objects.get_or_create(
            user=manager, organization=org, defaults={'role': 'manager'}
        )

        # ── Properties ────────────────────────────────
        properties_data = [
            {'name': 'The Meridian', 'address': '450 Pacific Ave', 'city': 'San Francisco', 'state': 'CA', 'zip_code': '94133', 'property_type': 'residential', 'total_units': 24, 'year_built': 2018},
            {'name': 'Harbor View Apartments', 'address': '88 Embarcadero', 'city': 'San Francisco', 'state': 'CA', 'zip_code': '94105', 'property_type': 'residential', 'total_units': 36, 'year_built': 2015},
            {'name': 'Innovation Hub', 'address': '200 Brannan St', 'city': 'San Francisco', 'state': 'CA', 'zip_code': '94107', 'property_type': 'commercial', 'total_units': 12, 'year_built': 2020},
            {'name': 'Sunset Gardens', 'address': '1200 Irving St', 'city': 'San Francisco', 'state': 'CA', 'zip_code': '94122', 'property_type': 'residential', 'total_units': 18, 'year_built': 2012},
            {'name': 'Downtown Lofts', 'address': '555 Mission St', 'city': 'San Francisco', 'state': 'CA', 'zip_code': '94105', 'property_type': 'mixed', 'total_units': 30, 'year_built': 2019},
            {'name': 'Bayview Residences', 'address': '3200 3rd Street', 'city': 'San Francisco', 'state': 'CA', 'zip_code': '94124', 'property_type': 'residential', 'total_units': 16, 'year_built': 2016},
        ]

        properties = []
        for pdata in properties_data:
            prop, _ = Property.objects.get_or_create(
                name=pdata['name'], organization=org,
                defaults=pdata,
            )
            properties.append(prop)
        self.stdout.write(f'  ✅ Properties: {len(properties)} created')

        # ── Units ─────────────────────────────────────
        unit_statuses = ['occupied', 'occupied', 'occupied', 'occupied', 'vacant', 'maintenance']
        units = []
        for prop in properties:
            existing = Unit.objects.filter(property=prop, organization=org).count()
            if existing >= prop.total_units:
                units.extend(list(Unit.objects.filter(property=prop, organization=org)))
                continue
            for i in range(1, prop.total_units + 1):
                unit, _ = Unit.objects.get_or_create(
                    property=prop, unit_number=f'{i:03d}', organization=org,
                    defaults={
                        'bedrooms': random.choice([1, 1, 2, 2, 3]),
                        'bathrooms': random.choice([1, 1, 2]),
                        'square_feet': random.randint(600, 1800),
                        'rent_amount': Decimal(random.randint(1800, 4500)),
                        'status': random.choice(unit_statuses),
                        'floor': (i - 1) // 6 + 1,
                        'description': f'Unit {i:03d} in {prop.name}',
                    },
                )
                units.append(unit)
        self.stdout.write(f'  ✅ Units: {len(units)} created')

        # ── Tenant users ──────────────────────────────
        tenant_names = [
            ('Michael', 'Chen'), ('Jessica', 'Martinez'), ('David', 'Thompson'),
            ('Emily', 'Wilson'), ('James', 'Anderson'), ('Sophia', 'Lee'),
            ('Daniel', 'Taylor'), ('Olivia', 'Brown'), ('William', 'Garcia'),
            ('Ava', 'Hernandez'), ('Robert', 'King'), ('Isabella', 'Wright'),
            ('Matthew', 'Lopez'), ('Mia', 'Hill'), ('Christopher', 'Scott'),
        ]

        tenant_profiles = []
        occupied_units = [u for u in units if u.status == 'occupied']
        for i, (first, last) in enumerate(tenant_names):
            if i >= len(occupied_units):
                break
            t_user, _ = User.objects.get_or_create(
                email=f'{first.lower()}.{last.lower()}@email.com',
                defaults={'first_name': first, 'last_name': last, 'phone': f'(555) {random.randint(100, 999)}-{random.randint(1000, 9999)}'},
            )
            if not t_user.has_usable_password():
                t_user.set_password('tenant123')
                t_user.save()
            OrganizationMembership.objects.get_or_create(
                user=t_user, organization=org, defaults={'role': 'tenant'}
            )

            profile, _ = TenantProfile.objects.get_or_create(
                user=t_user, organization=org,
                defaults={
                    'unit': occupied_units[i],
                    'move_in_date': timezone.now().date() - timedelta(days=random.randint(30, 365)),
                    'emergency_contact_name': f'{first} Sr.',
                    'emergency_contact_phone': f'(555) {random.randint(100, 999)}-{random.randint(1000, 9999)}',
                    'emergency_contact_relation': random.choice(['Parent', 'Spouse', 'Sibling']),
                    'is_active': True,
                },
            )
            tenant_profiles.append(profile)
        self.stdout.write(f'  ✅ Tenants: {len(tenant_profiles)} created')

        # ── Leases ────────────────────────────────────
        leases = []
        for tp in tenant_profiles:
            if not tp.unit:
                continue
            start = timezone.now().date() - timedelta(days=random.randint(30, 300))
            lease, _ = Lease.objects.get_or_create(
                tenant=tp, unit=tp.unit, organization=org,
                defaults={
                    'start_date': start,
                    'end_date': start + timedelta(days=365),
                    'monthly_rent': tp.unit.rent_amount,
                    'security_deposit': tp.unit.rent_amount * 2,
                    'status': 'active',
                    'is_auto_renew': random.choice([True, False]),
                },
            )
            leases.append(lease)
        self.stdout.write(f'  ✅ Leases: {len(leases)} created')

        # ── Payments ──────────────────────────────────
        payment_count = 0
        statuses_weighted = ['paid'] * 7 + ['pending'] * 2 + ['overdue']
        methods = ['bank_transfer', 'credit_card', 'check', 'cash']
        for lease in leases:
            for month_offset in range(6):
                due = timezone.now().date() - timedelta(days=30 * month_offset)
                status = random.choice(statuses_weighted)
                _, created = Payment.objects.get_or_create(
                    lease=lease, tenant=lease.tenant, due_date=due, organization=org,
                    defaults={
                        'amount': lease.monthly_rent,
                        'payment_date': due - timedelta(days=random.randint(0, 5)) if status == 'paid' else None,
                        'status': status,
                        'method': random.choice(methods) if status == 'paid' else '',
                        'transaction_id': f'TXN-{random.randint(100000, 999999)}' if status == 'paid' else '',
                        'late_fee': Decimal('50.00') if status == 'overdue' else Decimal('0.00'),
                    },
                )
                if created:
                    payment_count += 1
        self.stdout.write(f'  ✅ Payments: {payment_count} created')

        # ── Maintenance Tickets ───────────────────────
        ticket_titles = [
            'Leaking faucet in kitchen', 'AC not cooling properly', 'Broken window latch',
            'Toilet running continuously', 'Dishwasher not draining', 'Smoke detector beeping',
            'Water heater issue', 'Garbage disposal jammed', 'Light fixture flickering',
            'Door lock sticking', 'Ceiling fan wobbling', 'Mold in bathroom',
        ]
        categories = ['plumbing', 'electrical', 'hvac', 'appliance', 'structural', 'other']
        ticket_count = 0
        for title in ticket_titles:
            unit = random.choice(units)
            _, created = MaintenanceTicket.objects.get_or_create(
                title=title, organization=org,
                defaults={
                    'description': f'Tenant reported: {title.lower()}. Please investigate and repair.',
                    'unit': unit,
                    'reported_by': random.choice([admin, manager]),
                    'assigned_to': manager if random.random() > 0.3 else None,
                    'priority': random.choice(['low', 'medium', 'medium', 'high', 'urgent']),
                    'status': random.choice(['open', 'open', 'in_progress', 'resolved']),
                    'category': random.choice(categories),
                },
            )
            if created:
                ticket_count += 1
        self.stdout.write(f'  ✅ Maintenance Tickets: {ticket_count} created')

        # ── Notifications ─────────────────────────────
        notif_data = [
            ('Payment Received', 'Payment of $2,400 received from Michael Chen', 'payment'),
            ('Lease Expiring', 'Lease for Unit 005 expires in 30 days', 'lease'),
            ('Maintenance Alert', 'Urgent: Water heater issue reported in Unit 012', 'maintenance'),
            ('New Tenant', 'Jessica Martinez has been registered as a new tenant', 'info'),
            ('Overdue Payment', 'Payment from David Thompson is 5 days overdue', 'warning'),
            ('Ticket Resolved', 'Maintenance ticket "Leaking faucet" has been resolved', 'success'),
        ]
        notif_count = 0
        for title, msg, ntype in notif_data:
            _, created = Notification.objects.get_or_create(
                title=title, user=admin, organization=org,
                defaults={
                    'message': msg,
                    'notification_type': ntype,
                    'is_read': random.choice([True, False]),
                },
            )
            if created:
                notif_count += 1
        self.stdout.write(f'  ✅ Notifications: {notif_count} created')

        self.stdout.write(self.style.SUCCESS('\n🎉 Demo data seeded successfully!'))
        self.stdout.write(f'\n  Login with:')
        self.stdout.write(f'    Email: admin@propmanager.com')
        self.stdout.write(f'    Password: admin123')
        self.stdout.write(f'    Organization: {org.name}\n')
