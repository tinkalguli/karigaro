# frozen_string_literal: true

FactoryBot.define do
  factory :city do
    sequence(:name) { |n| "City #{n}" }
    sequence(:slug) { |n| "city-#{n}" }
    state { "Assam" }
    country { "India" }
    center_latitude { 26.1445 }
    center_longitude { 91.7362 }
    service_radius_km { 25 }
    active { true }
  end

  factory :user do
    sequence(:email) { |n| "admin#{n}@karigaro.com" }
    full_name { "Admin User" }
    password { "password123" }
    role { "admin" }
    active { true }
  end

  factory :customer do
    full_name { "Tinkal Deka" }
    sequence(:phone) { |n| format("98640%05d", n % 100_000) }
    email { "customer@example.com" }
  end

  factory :service do
    sequence(:name) { |n| "Service #{n}" }
    sequence(:slug) { |n| "service-#{n}" }
    description { "A professional home service." }
    icon { "bolt" }
    examples { ["Example job"] }
    position { 1 }
    active { true }
  end

  factory :city_service do
    city
    service
    active { true }
  end

  factory :technician do
    city
    full_name { "Ranjit Das" }
    sequence(:phone) { |n| format("98641%05d", n % 100_000) }
    skills { ["Wiring"] }
    status { "available" }
    active { true }
  end

  factory :technician_service do
    technician
    service
  end

  factory :booking do
    customer
    service
    city
    booking_type { "normal" }
    status { "pending" }
    preferred_date { Date.current + 1 }
    preferred_time_slot { "10:00 - 12:00" }
    description { "Ceiling fan making a loud grinding noise." }
    tatkal_fee_amount { 0 }

    trait :tatkal do
      booking_type { "tatkal" }
      preferred_date { Date.current }
      preferred_time_slot { "ASAP (1-3 hours)" }
      tatkal_fee_amount { 150 }
    end

    trait :with_address do
      after(:create) do |booking|
        create(:address, addressable: booking, city: booking.city)
      end
    end
  end

  factory :address do
    association :addressable, factory: :booking
    city
    full_address { "House 12, Zoo Road, Guwahati" }
    landmark { "Near Apollo Pharmacy" }
    apartment_floor { "2nd floor" }
    formatted_address { "Zoo Road, Guwahati, Assam" }
    latitude { 26.1735 }
    longitude { 91.7898 }
  end

  factory :setting do
    sequence(:key) { |n| "setting_#{n}" }
    value { "value" }
    value_type { "string" }
    description { "A setting" }
  end

  factory :payment do
    booking
    amount { 150 }
    currency { "INR" }
    status { "pending" }
  end
end
