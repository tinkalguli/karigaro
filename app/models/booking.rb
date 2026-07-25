# frozen_string_literal: true

# The core booking record. A booking reserves a technician visit — there is
# no fixed service price; cost is quoted after on-site inspection. The only
# upfront amount is the (configurable) tatkal priority fee, snapshotted in
# `tatkal_fee_amount` at creation time.
class Booking < ApplicationRecord
  BOOKING_TYPES = %w[tatkal normal contract].freeze
  STATUSES = %w[pending confirmed assigned technician_on_way work_started completed cancelled].freeze
  ACTIVE_STATUSES = %w[confirmed assigned technician_on_way work_started].freeze
  TERMINAL_STATUSES = %w[completed cancelled].freeze

  # Allowed status transitions. Enforced by Bookings::UpdateStatus.
  STATUS_TRANSITIONS = {
    "pending" => %w[confirmed cancelled],
    "confirmed" => %w[assigned cancelled],
    "assigned" => %w[technician_on_way work_started cancelled],
    "technician_on_way" => %w[work_started cancelled],
    "work_started" => %w[completed cancelled],
    "completed" => [],
    "cancelled" => []
  }.freeze

  belongs_to :customer
  belongs_to :service
  belongs_to :city
  belongs_to :technician, optional: true

  has_one :address, as: :addressable, dependent: :destroy
  has_many :photos, class_name: "BookingPhoto", dependent: :destroy
  has_many :payments, dependent: :restrict_with_error

  accepts_nested_attributes_for :address

  validates :number, presence: true, uniqueness: true
  validates :booking_type, inclusion: { in: BOOKING_TYPES }
  validates :status, inclusion: { in: STATUSES }
  validates :description, presence: true, length: { minimum: 10, maximum: 2000 }
  validates :tatkal_fee_amount, numericality: { greater_than_or_equal_to: 0 }
  validates :preferred_date, presence: true, if: :normal?
  validates :preferred_time_slot, presence: true, if: :normal?

  scope :recent_first, -> { order(created_at: :desc) }
  scope :active, -> { where(status: ACTIVE_STATUSES) }
  scope :for_date, ->(date) { where(preferred_date: date) }
  scope :created_on, ->(date) { where(created_at: date.all_day) }
  scope :with_details, -> { includes(:customer, :service, :city, :technician, :address) }

  before_validation :assign_number, on: :create

  BOOKING_TYPES.each do |value|
    define_method("#{value}?") { booking_type == value }
  end

  STATUSES.each do |value|
    define_method("status_#{value}?") { status == value }
  end

  def can_transition_to?(new_status)
    STATUS_TRANSITIONS.fetch(status, []).include?(new_status)
  end

  def terminal?
    TERMINAL_STATUSES.include?(status)
  end

  private

  # Human-friendly unique reference, e.g. FM-260725-8G4KQ2
  def assign_number
    return if number.present?

    date_part = Time.current.strftime("%y%m%d")
    5.times do
      candidate = "FM-#{date_part}-#{SecureRandom.alphanumeric(6).upcase}"
      unless self.class.exists?(number: candidate)
        self.number = candidate
        break
      end
    end
  end
end
