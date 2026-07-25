# frozen_string_literal: true

# Composable filtering/sorting for the admin bookings list.
#
#   BookingsQuery.new(filters: params).call
#
# Supported filters: search (booking number / customer name / phone), status,
# booking_type, service_id, technician_id, city_id, date_from, date_to.
class BookingsQuery
  SORTABLE_COLUMNS = %w[created_at preferred_date status].freeze

  def initialize(relation: Booking.all, filters: {})
    @relation = relation
    @filters = filters
  end

  def call
    scope = @relation.with_details
    scope = search(scope)
    scope = filter_exact(scope, :status)
    scope = filter_exact(scope, :booking_type)
    scope = filter_exact(scope, :service_id)
    scope = filter_exact(scope, :technician_id)
    scope = filter_exact(scope, :city_id)
    scope = filter_dates(scope)
    sort(scope)
  end

  private

  def search(scope)
    term = @filters[:search].to_s.strip
    return scope if term.blank?

    pattern = "%#{ActiveRecord::Base.sanitize_sql_like(term)}%"
    scope.left_joins(:customer).where(
      "bookings.number ILIKE :q OR customers.full_name ILIKE :q OR customers.phone ILIKE :q",
      q: pattern
    )
  end

  def filter_exact(scope, key)
    value = @filters[key].presence
    value ? scope.where(key => value) : scope
  end

  def filter_dates(scope)
    from = parse_date(@filters[:date_from])
    to = parse_date(@filters[:date_to])
    scope = scope.where(created_at: from.beginning_of_day..) if from
    scope = scope.where(created_at: ..to.end_of_day) if to
    scope
  end

  def sort(scope)
    column = SORTABLE_COLUMNS.include?(@filters[:sort].to_s) ? @filters[:sort] : "created_at"
    direction = @filters[:direction].to_s.casecmp?("asc") ? :asc : :desc
    scope.order(column => direction, id: :desc)
  end

  def parse_date(value)
    value.presence && Date.iso8601(value.to_s)
  rescue Date::Error
    nil
  end
end
