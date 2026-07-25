# frozen_string_literal: true

# Idempotent seeds: safe to run repeatedly in any environment.
# Sample technicians/bookings are development-only.

puts "Seeding settings..."
Setting.seed_defaults!
# Keep public lead number in sync (seed_defaults! does not overwrite existing rows).
Setting.find_by(key: "support_phone")&.update!(value: "9395642144")

puts "Seeding city: Guwahati..."
guwahati = City.find_or_create_by!(slug: "guwahati") do |city|
  city.name = "Guwahati"
  city.state = "Assam"
  city.country = "India"
  city.center_latitude = 26.1445
  city.center_longitude = 91.7362
  city.service_radius_km = 25
  city.active = true
end

puts "Seeding services..."
electrician = Service.find_or_create_by!(slug: "electrician") do |service|
  service.name = "Electrician"
  service.description = "Certified electricians for every job — from a loose switch to complete new wiring."
  service.icon = "bolt"
  service.position = 1
  service.examples = [
    "Fan installation", "Switch repair", "Wiring", "MCB", "Light fitting",
    "Power issue", "New electrical work"
  ]
end

wifi = Service.find_or_create_by!(slug: "wifi-internet-repair") do |service|
  service.name = "WiFi & Internet Repair"
  service.description = "Fast fixes for routers, dead zones and slow connections — home or office."
  service.icon = "wifi"
  service.position = 2
  service.examples = [
    "Router setup", "Internet not working", "WiFi slow", "Router replacement",
    "LAN wiring", "Office WiFi", "Mesh setup"
  ]
end

[electrician, wifi].each do |service|
  CityService.find_or_create_by!(city: guwahati, service: service)
end

puts "Seeding admin user..."
admin_email = ENV.fetch("ADMIN_EMAIL", "admin@karigaro.com")
admin_password = ENV["ADMIN_PASSWORD"].presence || (Rails.env.production? ? nil : "changeme123")

if admin_password
  User.find_or_create_by!(email: admin_email) do |user|
    user.full_name = "Karigaro Admin"
    user.role = "super_admin"
    user.password = admin_password
  end
  puts "  admin: #{admin_email}"
else
  puts "  skipped (set ADMIN_EMAIL and ADMIN_PASSWORD to create the admin user)"
end

if Rails.env.development?
  puts "Seeding sample technicians (development only)..."
  [
    { full_name: "Ranjit Das", phone: "9864012301", skills: ["Wiring", "Fan installation", "MCB"],
      status: "available", services: [electrician] },
    { full_name: "Pranab Kalita", phone: "9864012302", skills: ["Light fitting", "Power issues"],
      status: "available", services: [electrician] },
    { full_name: "Dhruba Sarma", phone: "9864012303", skills: ["Router setup", "Mesh setup", "LAN wiring"],
      status: "available", services: [wifi] },
    { full_name: "Bikash Bora", phone: "9864012304", skills: ["Office WiFi", "Router replacement"],
      status: "offline", services: [wifi, electrician] }
  ].each do |attributes|
    technician = Technician.find_or_create_by!(phone: attributes[:phone]) do |t|
      t.full_name = attributes[:full_name]
      t.city = guwahati
      t.skills = attributes[:skills]
      t.status = attributes[:status]
    end
    attributes[:services].each do |service|
      TechnicianService.find_or_create_by!(technician: technician, service: service)
    end
  end
end

puts "Done."
