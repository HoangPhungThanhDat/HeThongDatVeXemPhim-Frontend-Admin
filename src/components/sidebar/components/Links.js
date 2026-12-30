
import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Box, HStack, Text, useColorModeValue, Badge } from "@chakra-ui/react";
import { useNotification } from "../../../contexts/NotificationContext";

// ─────────────────────────────────────────────────────────────────
// DIVIDER COMPONENT
// ─────────────────────────────────────────────────────────────────
function SidebarDivider({ label }) {
  const dividerColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const labelColor = useColorModeValue("gray.500", "gray.400");

  return (
    <Box
      as="div"
      mt="20px"
      mb="12px"
      px="20px"
      role="separator"
      aria-label={label}
    >
      <HStack spacing="10px" mb="6px">
        <Box flex="1" h="1px" bg={dividerColor} />
        <Text
          fontSize="10px"
          fontWeight="700"
          letterSpacing="1.2px"
          color={labelColor}
          textTransform="uppercase"
          whiteSpace="nowrap"
        >
          {label}
        </Text>
      </HStack>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────
// MENU ITEM
// ─────────────────────────────────────────────────────────────────
function SidebarItem({ route, isActive = false, badge = 0 }) {
  const activeColor = useColorModeValue("brand.500", "white");
  const textColor = useColorModeValue("secondaryGray.900", "white");
  const activeBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const hoverBg = useColorModeValue("gray.100", "whiteAlpha.50");

  return (
    <NavLink to={`${route.layout}${route.path}`}>
      <Box
        px="20px"
        py="10px"
        mx="12px"
        mb="4px"
        borderRadius="10px"
        bg={isActive ? activeBg : "transparent"}
        _hover={{ bg: isActive ? activeBg : hoverBg }}
        transition="all 0.2s ease"
      >
        <HStack spacing="12px" justify="space-between" w="100%">
          <HStack spacing="12px" flex="1" minW={0}>
            {route.icon && (
              <Box
                color={isActive ? activeColor : textColor}
                fontSize="16px"
                display="flex"
                alignItems="center"
              >
                {route.icon}
              </Box>
            )}
            <Text
              fontSize="14px"
              fontWeight={isActive ? "600" : "500"}
              color={isActive ? activeColor : textColor}
              noOfLines={1}
            >
              {route.name}
            </Text>
          </HStack>

          {badge > 0 && (
            <Badge
              bg="red.500"
              color="white"
              borderRadius="full"
              fontSize="10px"
              fontWeight="700"
              px="6px"
              py="1px"
              minW="18px"
              textAlign="center"
              flexShrink={0}
            >
              {badge > 99 ? "99+" : badge}
            </Badge>
          )}
        </HStack>
      </Box>
    </NavLink>
  );
}

// ─────────────────────────────────────────────────────────────────
// HELPER: nhận diện route Đơn hàng
// ─────────────────────────────────────────────────────────────────
function isOrderRoute(route) {
  const path = (route?.path || "").toLowerCase();
  const name = (route?.name || "").toLowerCase();
  return (
    path.includes("quanlydonhang") ||
    path.includes("don-hang") ||
    path.includes("donhang") ||
    path.includes("order") ||
    name.includes("đơn hàng")
  );
}

// ─────────────────────────────────────────────────────────────────
// MENU GROUP
// ─────────────────────────────────────────────────────────────────
function SidebarGroup({ route, currentPath }) {
  const { unreadCount } = useNotification();   // ← lấy trực tiếp trong group

  const [isOpen, setIsOpen] = React.useState(
    route.children?.some(
      (child) => currentPath === `${child.layout}${child.path}`
    ) || false
  );

  // Tự động mở nhóm khi route con active
  React.useEffect(() => {
    if (
      route.children?.some(
        (child) => currentPath === `${child.layout}${child.path}`
      )
    ) {
      setIsOpen(true);
    }
  }, [currentPath, route.children]);

  const textColor = useColorModeValue("secondaryGray.900", "white");
  const activeColor = useColorModeValue("brand.500", "white");
  const hoverBg = useColorModeValue("gray.100", "whiteAlpha.50");
  const arrowColor = useColorModeValue("gray.400", "gray.500");
  const submenuBorder = useColorModeValue("gray.200", "whiteAlpha.200");

  const hasActiveChild = route.children?.some(
    (child) => currentPath === `${child.layout}${child.path}`
  );

  return (
    <Box mb="4px">
      {/* Header nhóm */}
      <Box
        px="20px"
        py="10px"
        mx="12px"
        borderRadius="10px"
        cursor="pointer"
        onClick={() => setIsOpen((v) => !v)}
        _hover={{ bg: hoverBg }}
        transition="all 0.2s ease"
      >
        <HStack spacing="12px" justify="space-between">
          <HStack spacing="12px">
            {route.icon && (
              <Box
                color={hasActiveChild ? activeColor : textColor}
                fontSize="16px"
                display="flex"
                alignItems="center"
              >
                {route.icon}
              </Box>
            )}
            <Text
              fontSize="14px"
              fontWeight={hasActiveChild ? "600" : "500"}
              color={hasActiveChild ? activeColor : textColor}
              noOfLines={1}
            >
              {route.name}
            </Text>
          </HStack>
          <Box
            color={arrowColor}
            fontSize="12px"
            transform={isOpen ? "rotate(90deg)" : "rotate(0deg)"}
            transition="transform 0.2s ease"
          >
            ▶
          </Box>
        </HStack>
      </Box>

      {/* Submenu */}
      {isOpen && (
        <Box
          mt="2px"
          ml="20px"
          borderLeft="2px solid"
          borderColor={submenuBorder}
        >
          {route.children
            ?.filter((child) => !child.hidden)
            .map((child, idx) => {
              const childPath = `${child.layout}${child.path}`;
              const isChildActive = currentPath === childPath;
              const badge =
                isOrderRoute(child) && unreadCount > 0 ? unreadCount : 0;
              return (
                <SidebarItem
                  key={idx}
                  route={child}
                  isActive={isChildActive}
                  badge={badge}
                />
              );
            })}
        </Box>
      )}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────
// MAIN LINKS COMPONENT
// ─────────────────────────────────────────────────────────────────
function SidebarLinks({ routes }) {
  const location = useLocation();
  const currentPath = location.pathname;
  const { unreadCount } = useNotification();

  return (
    <Box>
      {routes.map((route, index) => {
        if (route.hidden) return null;

        if (route.type === "divider") {
          return <SidebarDivider key={`divider-${index}`} label={route.label} />;
        }

        if (route.children && route.children.length > 0) {
          return (
            <SidebarGroup
              key={`group-${index}`}
              route={route}
              currentPath={currentPath}
            />
          );
        }

        if (route.layout && route.path) {
          const routePath = `${route.layout}${route.path}`;
          const isActive = currentPath === routePath;
          const badge = isOrderRoute(route) && unreadCount > 0 ? unreadCount : 0;
          return (
            <SidebarItem
              key={`item-${index}`}
              route={route}
              isActive={isActive}
              badge={badge}
            />
          );
        }

        return null;
      })}
    </Box>
  );
}

export default SidebarLinks;