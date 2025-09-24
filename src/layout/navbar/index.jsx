import React, { useEffect, useState } from "react";
import {
  UserOutlined,
  QuestionCircleOutlined,
  DownOutlined,
  UpOutlined,
  CloseOutlined,
  ShoppingOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Dropdown, Menu, notification, Modal } from "antd";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Elementthree from "./elementthree";
import ShoppingCart from "./shoppingcart";
import TableSearch from "../../common/TableSearch";
import { fetchCategories, fetchItems } from "../../api";
import { getCurrentUser, signOut } from "../../utils/auth-client";
import { loginSuccess, logout as logoutAction } from "../../app/authSlice";
// import { clearCart } from "../../app/cartSlice"; // Import if you want to clear cart on logout

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart?.items);
  const [searchValue, setSearchValue] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [categoriesData, setCategoriesData] = useState([]);
  const reduxUser = useSelector((state) => state.auth.user);
  const [currentUser, setCurrentUser] = useState(reduxUser);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await getCurrentUser();
        if (user) {
          dispatch(loginSuccess({ user, token: user.token }));
          setCurrentUser(user);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      }
    };
    fetchUser();
  }, [dispatch]);

  useEffect(() => {
    const getCategories = async () => {
      try {
        const data = await fetchCategories();
        setCategoriesData(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    getCategories();
  }, []);

  // Logout handler
// Logout handler
const handleLogout = async () => {
  Modal.confirm({
    title: "Logout",
    content: "Are you sure you want to logout?",
    okText: "Yes, Logout",
    cancelText: "Cancel",
    onOk: async () => {
      try {
        // Sign out from Better-Auth
        await signOut();
        
        // Clear Redux state
        dispatch(logoutAction());
        
        // Clear local user state
        setCurrentUser(null);
        
        // Close dropdown
        setDropdownOpen(false);
        
        // Show success notification
        notification.success({
          message: "Logged Out",
          description: "You have been logged out successfully",
        });
        
        // Navigate to home page
        setTimeout(() => {
          navigate("/", { replace: true });
        }, 100);
        
      } catch (error) {
        console.error("Logout error:", error);
        notification.error({
          message: "Logout Failed",
          description: error.message || "An error occurred while logging out",
        });
      }
    },
  });
};

  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      handleLogout();
    } else {
      navigate(`/${key}`);
    }
    setDropdownOpen(false);
  };

  // Dropdown menu for logged-in users
  const loggedInMenu = (
    <Menu
      onClick={handleMenuClick}
      items={[
        {
          key: "register",
          label: (
            <div className="flex items-center gap-2">
              <UserOutlined />
              <span>My Account</span>
            </div>
          ),
        },
        {
          key: "orders",
          label: (
            <div className="flex items-center gap-2">
              <ShoppingOutlined />
              <span>Orders</span>
            </div>
          ),
        },
        {
          type: "divider",
        },
        {
          key: "logout",
          label: (
            <div className="flex items-center gap-2 text-red-500">
              <LogoutOutlined />
              <span>Logout</span>
            </div>
          ),
        },
      ]}
    />
  );

  // Dropdown menu for non-logged-in users
  const guestMenu = (
    <Menu
      onClick={handleMenuClick}
      items={[
        {
          key: "login",
          label: (
            <Button className="w-full bg-orange-500 text-white font-bold">
              Sign In
            </Button>
          ),
        },
        {
          key: "register",
          label: (
            <div className="flex items-center gap-2">
              <UserOutlined />
              <span>Create Account</span>
            </div>
          ),
        },
      ]}
    />
  );

  const helpMenu = (
    <Menu
      items={[
        {
          key: "help-center",
          label: (
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span>Help Center</span>
              </div>
              <div className="flex flex-col mt-2 space-y-1">
                <span>Place an order</span>
                <span>Payment options</span>
                <span>Track an order</span>
                <span>Cancel an order</span>
                <span>Returns & Refunds</span>
              </div>
            </div>
          ),
        },
      ]}
    />
  );

  const handleDropdownVisibleChange = (visible) => {
    setDropdownOpen(visible);
  };

  const handleSearch = async () => {
    const trimmed = searchValue.trim();
    if (!trimmed) return;
    const lowerQuery = trimmed.toLowerCase();

    const matchedCategory = categoriesData.find(
      (cat) => cat.title.toLowerCase() === lowerQuery
    );
    if (matchedCategory) {
      navigate(`/category/${matchedCategory.title.toLowerCase()}`);
      return;
    }

    try {
      const products = await fetchItems({ name: trimmed });

      const matchedProduct = products.find(
        (prod) => prod.name.toLowerCase() === lowerQuery
      );
      if (matchedProduct) {
        navigate(`/product/${matchedProduct._id}`, {
          state: { product: matchedProduct },
        });
      } else {
        notification.error({
          message: "Product Not Found",
          description: "No product matches the search term.",
        });
      }
    } catch (error) {
      notification.error({
        message: "Search Error",
        description: "An error occurred while searching for products.",
      });
    }
  };

  const clearSearch = () => {
    setSearchValue("");
    navigate("/");
  };

  return (
    <>
      {/* Top Line for Sell */}
      <div className="bg-orange-500 py-2">
        <div className="md:max-w-7xl mx-auto flex justify-between items-center px-4 text-sm">
          <button
            className="text-white font-bold hover:underline"
            onClick={() => navigate("/sell")}
          >
            Sell on Didara Nigeria
          </button>
        </div>
      </div>

      {/* Navbar */}
      <div className="bg-white">
        <div className="md:max-w-7xl mx-auto flex py-3 justify-between items-center">
          {/* Logo */}
          <span className="flex flex-col space-y-1 justify-start">
            <Elementthree />
            <div>
              <h2 className="font-bold leading-tight">
                <span className="text-orange-500 ml-10 font-extrabold">
                  Didara
                </span>{" "}
                <span className="text-black font-extrabold">Nigeria</span>
              </h2>
              <small className="block text-sm text-gray-600 align-middle">
                Made in Nigeria flagship mall
              </small>
            </div>
          </span>

          {/* Search Bar */}
          <div className="w-[500px] flex flex-2 gap-2 h-[40px]">
            <TableSearch
              placeholder="Search Products and categories"
              className="w-full"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              allowClear={{
                clearIcon: (
                  <div onClick={clearSearch}>
                    <CloseOutlined />
                  </div>
                ),
              }}
            />
            <Button
              className="bg-orange-500 text-[#FFF] h-[40px] text-md"
              onClick={handleSearch}
            >
              SEARCH
            </Button>
          </div>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <Dropdown
                overlay={loggedInMenu}
                trigger={["click"]}
                open={dropdownOpen}
                onVisibleChange={handleDropdownVisibleChange}
              >
                <div className="cursor-pointer flex items-center space-x-2">
                  <Avatar icon={<UserOutlined />} />
                  <span>Hi, {currentUser.name}</span>
                  {dropdownOpen ? (
                    <UpOutlined className="ml-1" />
                  ) : (
                    <DownOutlined className="ml-1" />
                  )}
                </div>
              </Dropdown>
            ) : (
              <Dropdown
                overlay={guestMenu}
                trigger={["click"]}
                open={dropdownOpen}
                onVisibleChange={handleDropdownVisibleChange}
              >
                <div className="cursor-pointer">
                  <Button className="border-none flex items-center">
                    <UserOutlined className="mr-1" />
                    Account
                    {dropdownOpen ? (
                      <UpOutlined className="ml-1" />
                    ) : (
                      <DownOutlined className="ml-1" />
                    )}
                  </Button>
                </div>
              </Dropdown>
            )}

            {/* Help Dropdown */}
            <Dropdown overlay={helpMenu} trigger={["click"]}>
              <Button className="border-none flex items-center">
                <QuestionCircleOutlined className="mr-1" />
                Help
                <DownOutlined className="ml-1" />
              </Button>
            </Dropdown>

            {/* Shopping Cart */}
            <ShoppingCart items={cart?.length} />
          </div>
        </div>
      </div>
    </>
  );
}